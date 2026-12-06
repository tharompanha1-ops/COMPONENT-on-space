import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import * as THREE from 'three'
import { Camera, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsDown, ChevronsUp, Gamepad2, Maximize2, Minus, Plus } from 'lucide-react'
import { bridge } from '@/components/three/bridge'
import { useScene } from '@/state/sceneStore'
import { useUi } from '@/state/uiStore'
import { useT } from '@/localization'
import { toastSuccess } from '@/state/toastStore'
import { fmt } from '@/mathematics/vectorValidation'
import { haptic } from '@/utils/cn'

/** Smooth zoom toward the orbit target (keeps the view direction) */
function zoomBy(factor: number) {
  const { camera, controls } = bridge
  if (!camera || !controls) return
  const target = controls.target
  const dir = camera.position.clone().sub(target)
  const len = THREE.MathUtils.clamp(dir.length() * factor, 2, 155)
  dir.setLength(len)
  camera.position.copy(target.clone().add(dir))
  controls.update()
}

/** Save the current canvas as a PNG download */
function screenshot(name: string) {
  const dom = bridge.dom
  if (!dom) return
  const url = dom.toDataURL('image/png')
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
}

/**
 * Shared flight input — written by the D-pad buttons AND keyboard shortcuts,
 * consumed once per frame by the GamePad loop.
 * x: -1 left .. +1 right · y: -1 back .. +1 forward · pan: -1 sink .. +1 rise
 */
const flight = { x: 0, y: 0, pan: 0 }

/** Keyboard flight shortcuts (desktop): WASD/arrows move, Q/E rise/sink, ± zoom, 0 reset */
function useFlightKeys() {
  useEffect(() => {
    const isField = (el: EventTarget | null) => {
      const tag = (el as HTMLElement | null)?.tagName
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
    }
    const onDown = (e: KeyboardEvent) => {
      if (isField(e.target) || e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toLowerCase()
      let handled = true
      if (k === 'w' || k === 'arrowup') flight.y = 1
      else if (k === 's' || k === 'arrowdown') flight.y = -1
      else if (k === 'a' || k === 'arrowleft') flight.x = -1
      else if (k === 'd' || k === 'arrowright') flight.x = 1
      else if (k === 'q' || k === 'r' || k === 'pageup') flight.pan = 1
      else if (k === 'e' || k === 'f' || k === 'pagedown') flight.pan = -1
      else if (k === '+' || k === '=') zoomBy(1 / 1.3)
      else if (k === '-' || k === '_') zoomBy(1.3)
      else if (k === '0' || k === 'home') useScene.getState().requestCamPreset('reset')
      else handled = false
      if (handled) e.preventDefault()
    }
    const onUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'w' || k === 'arrowup' || k === 's' || k === 'arrowdown') flight.y = 0
      else if (k === 'a' || k === 'arrowleft' || k === 'd' || k === 'arrowright') flight.x = 0
      else if (k === 'q' || k === 'r' || k === 'pageup' || k === 'e' || k === 'f' || k === 'pagedown') flight.pan = 0
    }
    const onBlur = () => {
      flight.x = 0
      flight.y = 0
      flight.pan = 0
    }
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', onBlur)
    }
  }, [])
}

/**
 * Live coordinate chip (bottom-left, clear of the tool rail).
 * Completely hidden when the pointer is not over the draw plane.
 */
function CoordinateChip() {
  const ref = useRef<HTMLDivElement>(null)
  const joy = useUi((s) => s.padOpen)
  useEffect(() => {
    let raf = 0
    const tick = () => {
      const el = ref.current
      if (el) {
        const p = bridge.hoverPoint
        if (p) {
          el.style.display = ''
          el.textContent = `x ${fmt(p[0])}  y ${fmt(p[1])}  z ${fmt(p[2])}`
        } else {
          el.style.display = 'none'
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div
      ref={ref}
      aria-hidden
      className={`acrylic pointer-events-none absolute left-2 z-20 hidden rounded-xl px-2.5 py-1.5 font-mono text-[11px] font-bold tabular-nums text-[var(--accent-2)] sm:block ${
        joy ? 'bottom-[calc(125px+env(safe-area-inset-bottom))]' : 'bottom-[78px] sm:left-[80px] md:bottom-5'
      }`}
      style={{ direction: 'ltr' }}
    />
  )
}

/**
 * One cohesive game-controller panel with ALL buttons visible:
 *  • D-pad cross — ▲ straight · ▼ back · ◀ left · ▶ right (fly along the view)
 *  • side buttons — ⏫ rise · ⏬ sink
 * Hold any button to keep moving. The look direction never snaps to the origin.
 */
export function GamePad() {
  const t = useT()
  useFlightKeys()
  const joy = useUi((s) => s.padOpen)
  const setPadOpen = useUi((s) => s.setPadOpen)
  const [heldPan, setHeldPan] = useState(false)

  // single loop drives fly + vertical pan (reads the shared flight input)
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const v = flight
      const { camera, controls } = bridge
      if (camera && controls && (v.x !== 0 || v.y !== 0)) {
        // game-style FLY: move along the view direction (not an orbit).
        // normalize diagonals so W+D is not √2 faster; gentle cruise speed.
        const mag = Math.hypot(v.x, v.y)
        const nx = v.x / (mag > 1 ? mag : 1)
        const ny = v.y / (mag > 1 ? mag : 1)
        const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion)
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion)
        const step = fwd.multiplyScalar(ny * 6.5 * dt).addScaledVector(right, nx * 6.5 * dt)
        camera.position.add(step)
        camera.position.set(
          THREE.MathUtils.clamp(camera.position.x, -200, 200),
          THREE.MathUtils.clamp(camera.position.y, -200, 200),
          THREE.MathUtils.clamp(camera.position.z, -30, 180),
        )
        const dir = new THREE.Vector3()
        camera.getWorldDirection(dir)
        camera.lookAt(camera.position.clone().addScaledVector(dir, 10))
        controls.target.copy(camera.position).addScaledVector(dir, 10)
        controls.update()
      }
      if (camera && controls && flight.pan !== 0) {
        const dz = flight.pan * 5 * dt
        camera.position.z += dz
        controls.target.z += dz
        const clamped = THREE.MathUtils.clamp(controls.target.z, -40, 160)
        if (clamped !== controls.target.z) {
          camera.position.z += clamped - controls.target.z
          controls.target.z = clamped
        }
        controls.update()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  // ---------- Minecraft-style D-pad: big chunky cross, multi-touch ----------
  const [held, setHeld] = useState<null | 'u' | 'd' | 'l' | 'r'>(null)

  const stopPan = () => {
    flight.pan = 0
    setHeldPan(false)
  }

  // per-axis hold — two thumbs can hold two buttons at once (forward + right = diagonal), like MC PE
  const axisHold = (axis: 'x' | 'y', v: number, dir: 'u' | 'd' | 'l' | 'r') => ({
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault()
      ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
      flight[axis] = v
      setHeld(dir)
      haptic()
    },
    onPointerUp: () => {
      flight[axis] = 0
      setHeld(null)
    },
    onPointerCancel: () => {
      flight[axis] = 0
      setHeld(null)
    },
  })

  // premium console keycap: glossy face, brushed ring, pressed-in accent state
  const padBtn =
    'relative flex h-[33px] w-[33px] touch-none select-none items-center justify-center rounded-[10px] text-ink transition-all duration-150 data-[held=true]:scale-90 data-[held=true]:text-white'
  const padBtnStyle = (held: boolean): React.CSSProperties => ({
    borderRadius: 10,
    border: '1px solid',
    borderColor: held ? 'color-mix(in srgb, var(--accent-2) 65%, transparent)' : 'var(--border-strong)',
    background: held
      ? 'linear-gradient(180deg, color-mix(in srgb, var(--accent-2) 85%, #000 8%), color-mix(in srgb, var(--accent) 80%, #000 12%))'
      : 'linear-gradient(180deg, rgba(255,255,255,0.75), color-mix(in srgb, var(--surface-solid) 68%, transparent) 38%, color-mix(in srgb, var(--surface-solid) 82%, transparent))',
    boxShadow: held
      ? 'inset 0 2px 6px rgba(0,0,0,0.28), 0 2px 10px color-mix(in srgb, var(--accent-2) 45%, transparent)'
      : 'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -2px 4px rgba(15,23,42,0.06), 0 2px 6px rgba(15,23,42,0.12)',
    WebkitBackdropFilter: 'saturate(170%) blur(12px)',
    backdropFilter: 'saturate(170%) blur(12px)',
  })
  const iconColor = (held: boolean) => (held ? '#ffffff' : 'var(--text)')
  const sideBtn =
    'relative flex h-[40px] w-[33px] touch-none select-none items-center justify-center rounded-[10px] transition-all duration-150 data-[held=true]:scale-90'
  const sideBtnStyle = (held: boolean): React.CSSProperties => ({
    borderRadius: 10,
    border: '1px solid',
    borderColor: held ? 'color-mix(in srgb, var(--c-move) 65%, transparent)' : 'var(--border-strong)',
    background: held
      ? 'linear-gradient(180deg, color-mix(in srgb, var(--c-move) 88%, #000 6%), color-mix(in srgb, var(--accent) 78%, #000 10%))'
      : 'linear-gradient(180deg, rgba(255,255,255,0.75), color-mix(in srgb, var(--surface-solid) 68%, transparent) 38%, color-mix(in srgb, var(--surface-solid) 82%, transparent))',
    boxShadow: held
      ? 'inset 0 2px 6px rgba(0,0,0,0.28), 0 2px 8px color-mix(in srgb, var(--c-move) 38%, transparent)'
      : 'inset 0 1px 0 rgba(255,255,255,0.7), inset 0 -2px 4px rgba(15,23,42,0.06), 0 2px 6px rgba(15,23,42,0.12)',
    color: held ? '#ffffff' : 'var(--c-move)',
    WebkitBackdropFilter: 'saturate(170%) blur(12px)',
    backdropFilter: 'saturate(170%) blur(12px)',
  })
  const btn =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-ink transition-all bg-[color-mix(in_srgb,var(--surface-solid)_50%,transparent)] border border-[var(--border)] hover:bg-[var(--surface-3)] active:scale-90'
  // ---- pill (segmented keycaps), TWO ROWS: [⟲|🎮] over [− ＋|📷] ----
  const pill = (
    <div
      className="flex flex-col items-center gap-1"
    >
      <div
        className="flex items-center gap-1 rounded-[16px] p-1"
        style={{
          background:
            'linear-gradient(160deg, color-mix(in srgb, #ffffff 55%, transparent), color-mix(in srgb, var(--surface-solid) 82%, transparent) 55%)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          backdropFilter: 'saturate(180%) blur(20px)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-1), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
        }}
      >
        <button
          type="button"
          className={btn}
          aria-label={t('lab.resetView')}
          title={t('lab.resetView')}
          onClick={() => {
            useScene.getState().requestCamPreset('reset')
            haptic()
          }}
        >
          <Maximize2 size={15} />
        </button>
        <span aria-hidden className="mx-0.5 h-5 w-px bg-[var(--border-strong)]" />
        <button
          type="button"
          className={btn}
          aria-label={t('lab.joystick')}
          title={t('lab.padMove')}
          data-active={joy}
          style={joy ? { background: 'color-mix(in srgb, var(--accent-2) 18%, transparent)', borderRadius: 10 } : undefined}
          onClick={() => {
            setPadOpen(!joy)
            haptic()
          }}
        >
          <Gamepad2 size={16} />
        </button>
      </div>
      <div
        className="flex items-center gap-1 rounded-[16px] p-1"
        style={{
          background:
            'linear-gradient(160deg, color-mix(in srgb, #ffffff 55%, transparent), color-mix(in srgb, var(--surface-solid) 82%, transparent) 55%)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          backdropFilter: 'saturate(180%) blur(20px)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-1), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
        }}
      >
        <button type="button" className={btn} aria-label={t('lab.zoomOut')} title={t('lab.zoomOut')} onClick={() => { zoomBy(1.3); haptic() }}>
          <Minus size={16} />
        </button>
        <button type="button" className={btn} aria-label={t('lab.zoomIn')} title={t('lab.zoomIn')} onClick={() => { zoomBy(1 / 1.3); haptic() }}>
          <Plus size={16} />
        </button>
        <span aria-hidden className="mx-0.5 h-5 w-px bg-[var(--border-strong)]" />
        <button
          type="button"
          className={btn}
          aria-label={t('lab.screenshot')}
          title={t('lab.screenshot')}
          onClick={() => {
            screenshot('vector-3d-lab.png')
            toastSuccess('lab.shotSaved')
            haptic()
          }}
        >
          <Camera size={15} />
        </button>
      </div>
    </div>
  )

  return (
    <>
            {/* ---- three compact cards, one baseline: D-pad (left) · pill (center) · up/down (right) ---- */}
      {/* D-pad card — bottom-left */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className="acrylic pointer-events-auto absolute bottom-[calc(10px+env(safe-area-inset-bottom))] left-2 z-20 rounded-2xl p-1.5"
        role="application"
        aria-label={t('lab.joystick')}
      >
        <div className="relative touch-none select-none" style={{ width: 107, height: 101, direction: 'ltr' }}>
          <button type="button" className={padBtn} style={{ ...padBtnStyle(held === 'u'), position: 'absolute', left: 33, top: 0 }} aria-label={t('lab.dirF')} title={t('lab.dirF')} {...axisHold('y', 1, 'u')}>
            <ChevronUp size={15} color={iconColor(held === 'u')} style={held === 'u' ? { filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.8))' } : undefined} />
          </button>
          <button type="button" className={padBtn} style={{ ...padBtnStyle(held === 'l'), position: 'absolute', left: 0, top: 34 }} aria-label={t('lab.dirL')} title={t('lab.dirL')} {...axisHold('x', -1, 'l')}>
            <ChevronLeft size={15} color={iconColor(held === 'l')} style={held === 'l' ? { filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.8))' } : undefined} />
          </button>
          <div
            aria-hidden
            className="absolute"
            style={{
              left: 33,
              top: 34,
              width: 33,
              height: 33,
              borderRadius: 10,
              background: 'radial-gradient(circle at 50% 30%, rgba(255,255,255,0.5), color-mix(in srgb, var(--surface-solid) 60%, transparent) 65%)',
              border: '1px solid var(--border)',
            }}
          />
          <button type="button" className={padBtn} style={{ ...padBtnStyle(held === 'r'), position: 'absolute', left: 66, top: 34 }} aria-label={t('lab.dirR')} title={t('lab.dirR')} {...axisHold('x', 1, 'r')}>
            <ChevronRight size={15} color={iconColor(held === 'r')} style={held === 'r' ? { filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.8))' } : undefined} />
          </button>
          <button type="button" className={padBtn} style={{ ...padBtnStyle(held === 'd'), position: 'absolute', left: 33, top: 68 }} aria-label={t('lab.dirB')} title={t('lab.dirB')} {...axisHold('y', -1, 'd')}>
            <ChevronDown size={15} color={iconColor(held === 'd')} style={held === 'd' ? { filter: 'drop-shadow(0 0 5px rgba(255,255,255,0.8))' } : undefined} />
          </button>
        </div>
      </motion.div>

      {/* pill card — bottom-center */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className="pointer-events-auto absolute bottom-[calc(10px+env(safe-area-inset-bottom))] left-1/2 z-20 -translate-x-1/2"
        role="toolbar"
        aria-label={t('lab.viewMenu')}
      >
        {pill}
      </motion.div>

      {/* rise / sink card — bottom-right */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 14 }}
        transition={{ type: 'spring', damping: 26, stiffness: 300 }}
        className="acrylic pointer-events-auto absolute bottom-[calc(10px+env(safe-area-inset-bottom))] right-2 z-20 flex flex-col gap-1 rounded-2xl p-1.5"
      >
        <button
          type="button"
          className={sideBtn}
          style={sideBtnStyle(heldPan && flight.pan === 1)}
          aria-label={t('lab.padUp')}
          title={t('lab.padUp')}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            e.preventDefault()
            flight.pan = 1
            setHeldPan(true)
            haptic()
          }}
          onPointerUp={stopPan}
          onPointerCancel={stopPan}
        >
          <ChevronsUp size={16} />
        </button>
        <button
          type="button"
          className={sideBtn}
          style={sideBtnStyle(heldPan && flight.pan === -1)}
          aria-label={t('lab.padDown')}
          title={t('lab.padDown')}
          onContextMenu={(e) => e.preventDefault()}
          onPointerDown={(e) => {
            e.preventDefault()
            flight.pan = -1
            setHeldPan(true)
            haptic()
          }}
          onPointerUp={stopPan}
          onPointerCancel={stopPan}
        >
          <ChevronsDown size={16} />
        </button>
      </motion.div>
    </>
  )
}

/** Standalone pill shown when the game HUD is hidden — same segmented keycap style */
export function FloatingPill() {
  const t = useT()
  const joy = useUi((s) => s.padOpen)
  const setPadOpen = useUi((s) => s.setPadOpen)
  const btn =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-ink transition-all bg-[color-mix(in_srgb,var(--surface-solid)_50%,transparent)] border border-[var(--border)] hover:bg-[var(--surface-3)] active:scale-90'
  return (
    <div
      className="pointer-events-none absolute bottom-[calc(12px+env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 md:bottom-4"
      role="toolbar"
      aria-label={t('lab.viewMenu')}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', damping: 26, stiffness: 320 }}
        className="pointer-events-auto flex items-center gap-1 rounded-[18px] p-1.5"
        style={{
          background:
            'linear-gradient(160deg, color-mix(in srgb, #ffffff 55%, transparent), color-mix(in srgb, var(--surface-solid) 82%, transparent) 55%)',
          WebkitBackdropFilter: 'saturate(180%) blur(20px)',
          backdropFilter: 'saturate(180%) blur(20px)',
          border: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-1), inset 0 1px 0 rgba(255, 255, 255, 0.4)',
        }}
      >
        <button type="button" className={btn} aria-label={t('lab.zoomOut')} title={t('lab.zoomOut')} onClick={() => { zoomBy(1.3); haptic() }}>
          <Minus size={16} />
        </button>
        <button type="button" className={btn} aria-label={t('lab.zoomIn')} title={t('lab.zoomIn')} onClick={() => { zoomBy(1 / 1.3); haptic() }}>
          <Plus size={16} />
        </button>
        <span aria-hidden className="mx-0.5 h-5 w-px bg-[var(--border-strong)]" />
        <button
          type="button"
          className={btn}
          aria-label={t('lab.resetView')}
          title={t('lab.resetView')}
          onClick={() => {
            useScene.getState().requestCamPreset('reset')
            haptic()
          }}
        >
          <Maximize2 size={15} />
        </button>
        <button
          type="button"
          className={btn}
          aria-label={t('lab.screenshot')}
          title={t('lab.screenshot')}
          onClick={() => {
            screenshot('vector-3d-lab.png')
            toastSuccess('lab.shotSaved')
            haptic()
          }}
        >
          <Camera size={15} />
        </button>
        <span aria-hidden className="mx-0.5 h-5 w-px bg-[var(--border-strong)]" />
        <button
          type="button"
          className={btn}
          aria-label={t('lab.joystick')}
          title={t('lab.padMove')}
          data-active={joy}
          style={joy ? { background: 'color-mix(in srgb, var(--accent-2) 18%, transparent)', borderRadius: 12 } : undefined}
          onClick={() => {
            setPadOpen(!joy)
            haptic()
          }}
        >
          <Gamepad2 size={16} />
        </button>
      </motion.div>
    </div>
  )
}

/**
 * Floating action pill centered under the canvas: zoom, reset, screenshot,
 * game controller toggle. Symmetric — no dead space.
 */
export function CanvasTools() {
  const t = useT()
  const joy = useUi((s) => s.padOpen)
  const setPadOpen = useUi((s) => s.setPadOpen)

  const btn =
    'flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-ink transition-all bg-[color-mix(in_srgb,var(--surface-solid)_50%,transparent)] border border-[var(--border)] hover:bg-[var(--surface-3)] active:scale-90'

  return (
    <>
      <CoordinateChip />
      {/* game controller HUD — includes the pill (pill row + D-pad + rise/sink).
          When the pad is OFF, the pill still floats on its own at the bottom. */}
      <AnimatePresence>{joy && <GamePad key="pad" />}</AnimatePresence>
      {!joy && <FloatingPill />}
    </>
  )
}
