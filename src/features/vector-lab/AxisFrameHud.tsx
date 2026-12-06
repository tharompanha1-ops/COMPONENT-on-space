import { useEffect, useRef } from 'react'
import { axisFrameState } from '@/components/three/AxisFrameTracker'
import { useUi } from '@/state/uiStore'

const AXIS_META = [
  { key: 'x', letter: 'X', color: '#ef4444', dark: '#dc2626' },
  { key: 'y', letter: 'Y', color: '#3b82f6', dark: '#2563eb' },
  { key: 'z', letter: 'Z', color: '#22c55e', dark: '#16a34a' },
] as const

const CHIP = 40 // px — big enough to read at a glance

/**
 * Premium frame HUD: X / Y / Z colored badges pinned to the frame of the device
 * (viewport edges). Each badge slides along the frame toward the screen-space
 * direction of its world axis, with a direction tail pointing outward.
 * Pure transform/opacity updates in one rAF loop — no React re-renders.
 */
export function AxisFrameHud() {
  const padOpen = useUi((s) => s.padOpen)
  const rootRef = useRef<HTMLDivElement>(null)
  const chipRefs = useRef<Array<HTMLDivElement | null>>([])
  const rotorRefs = useRef<Array<HTMLDivElement | null>>([])
  const letterRefs = useRef<Array<HTMLSpanElement | null>>([])

  useEffect(() => {
    let raf = 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sm = AXIS_META.map(() => ({ x: 0, y: 0, o: 1, init: false }))

    const tick = () => {
      const root = rootRef.current
      if (root) {
        const w = root.clientWidth
        const h = root.clientHeight
        // frame insets dodge the UI chrome: menu bar/tool rail (pad closed) or bottom HUD cards (pad open)
        const insetTop = padOpen ? 14 : 66
        const insetLeft = padOpen ? 14 : 74
        const insetBottom = padOpen ? 152 : 14
        const rx = Math.max(30, (w - insetLeft - 14) / 2)
        const ry = Math.max(30, (h - insetTop - insetBottom) / 2)
        const cx = w / 2
        const cy = insetTop + ry

        AXIS_META.forEach((m, i) => {
          const st = axisFrameState[m.key]
          const chip = chipRefs.current[i]
          const rotor = rotorRefs.current[i]
          const letter = letterRefs.current[i]
          if (!chip || !rotor || !letter) return

          const px = cx + st.dx * rx
          const py = cy + st.dy * ry
          // axis pointing at/away from the viewer → dim to 0.35 but NEVER vanish
          const o = 0.35 + Math.max(0, 1 - st.facing) * 0.65

          const cur = sm[i]
          if (!cur.init || reduced) {
            cur.x = px
            cur.y = py
            cur.o = o
            cur.init = true
          } else {
            cur.x += (px - cur.x) * 0.22
            cur.y += (py - cur.y) * 0.22
            cur.o += (o - cur.o) * 0.22
          }

          const ang = Math.atan2(st.dy, st.dx)
          chip.style.transform = `translate(${cur.x - CHIP / 2}px, ${cur.y - CHIP / 2}px)`
          chip.style.opacity = cur.o.toFixed(3)
          rotor.style.transform = `rotate(${ang}rad)`
          letter.style.transform = `rotate(${-ang}rad)`
        })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [padOpen])

  return (
    <div ref={rootRef} aria-hidden className="pointer-events-none absolute inset-0 z-20">
      {AXIS_META.map((m, i) => (
        <div
          key={m.key}
          ref={(el) => {
            chipRefs.current[i] = el
          }}
          className="absolute left-0 top-0 will-change-transform"
          style={{ width: CHIP, height: CHIP, opacity: 0 }}
        >
          {/* rotor: +x local = outward axis direction */}
          <div
            ref={(el) => {
              rotorRefs.current[i] = el
            }}
            className="absolute inset-0 will-change-transform"
          >
            {/* direction tail */}
            <span
              className="absolute left-1/2 top-1/2 h-[4px] w-[30px] -translate-y-1/2 rounded-full"
              style={{
                background: `linear-gradient(90deg, transparent, ${m.color})`,
                boxShadow: `0 0 6px ${m.color}80`,
              }}
            />
            {/* arrowhead */}
            <span
              className="absolute right-[-2px] top-1/2 h-0 w-0 -translate-y-1/2"
              style={{
                borderTop: '5px solid transparent',
                borderBottom: '5px solid transparent',
                borderLeft: `8px solid ${m.color}`,
                filter: `drop-shadow(0 0 4px ${m.color}90)`,
              }}
            />
            {/* solid colored badge with upright letter */}
            <span
              className="absolute left-1/2 top-1/2 flex h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/90 text-[14px] font-extrabold text-white"
              style={{
                background: `linear-gradient(180deg, ${m.color}, ${m.dark})`,
                boxShadow: `0 2px 8px rgba(15,23,42,.25), inset 0 1px 0 rgba(255,255,255,.5), 0 0 14px ${m.color}60`,
                textShadow: '0 1px 2px rgba(0,0,0,.35)',
              }}
            >
              <span
                ref={(el) => {
                  letterRefs.current[i] = el
                }}
                className="will-change-transform"
              >
                {m.letter}
              </span>
            </span>
          </div>
        </div>
      ))}
    </div>
  )
}
