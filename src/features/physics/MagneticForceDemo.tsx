import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { SceneCanvas } from '@/components/three/SceneCanvas'
import { Grids } from '@/components/three/Axes3D'
import { ArrowVec } from '@/components/three/ArrowVec'
import { ObjLabel } from '@/components/three/ObjLabel'
import { VectorInput } from '@/components/ui/VectorInput'
import { TeX } from '@/components/ui/TeX'
import { Panel } from '@/components/ui/Panel'
import { cross, magnitude, normalize, scale } from '@/mathematics/vectorOperations'
import { fmt } from '@/mathematics/vectorValidation'
import { useT } from '@/localization'
import type { Vec3 } from '@/types'

const B_PRESETS: Vec3[] = [
  [0, 0, 0.5],
  [0.5, 0, 0],
  [0, -0.5, 0],
]
const V_DIRS: Vec3[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]

/** Interactive F = q(v × B) demonstration */
export function MagneticForceDemo() {
  const t = useT()
  const [q, setQ] = useState(2) // μC
  const [speed, setSpeed] = useState(3) // m/s
  const [vDirIdx, setVDirIdx] = useState(0)
  const [B, setB] = useState<Vec3>(B_PRESETS[0])
  const [preset, setPreset] = useState(0)

  const v = useMemo<Vec3>(() => scale(V_DIRS[vDirIdx], speed), [vDirIdx, speed])
  const F = useMemo<Vec3>(() => scale(cross(v, B), q), [v, B, q]) // μN numerically
  const fMag = magnitude(F)
  const fUnit = useMemo(() => (fMag > 1e-9 ? normalize(F)! : null), [fMag])
  const fLen = 0.6 + Math.min(1.7, Math.log10(fMag + 1) + 0.4)

  const angleDeg = useMemo(() => {
    const m1 = magnitude(v)
    const m2 = magnitude(B)
    if (m1 < 1e-9 || m2 < 1e-9) return null
    const d = (v[0] * B[0] + v[1] * B[1] + v[2] * B[2]) / (m1 * m2)
    return (Math.acos(Math.min(1, Math.max(-1, d))) * 180) / Math.PI
  }, [v, B])

  const parallelWarn = angleDeg !== null && (Math.abs(angleDeg) < 0.5 || Math.abs(angleDeg - 180) < 0.5)

  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-[var(--border)] px-4 py-3">
        <h3 className="font-khmer text-[15px] font-bold text-ink">{t('phys.demoTitle1')}</h3>
        <p className="mt-0.5 text-[12.5px] text-dim">{t('phys.demoSub1')}</p>
      </div>
      <div className="h-[340px]">
        <SceneCanvas extent={6}>
          <Grids extent={6} xz />
          <BFieldArrows B={B} />
          <MovingCharge v={v} q={q} />
          <ArrowVec from={[0, 0, 0]} to={v} color="#22d3ee" width={0.06} />
          <ObjLabel position={[v[0] / 2, v[1] / 2 + 0.35, v[2] / 2]} color="#22d3ee" small>
            v
          </ObjLabel>
          {fUnit && (
            <>
              <ArrowVec from={[0, 0, 0]} to={scale(fUnit, fLen)} color="#fb7185" width={0.07} />
              <ObjLabel position={scale(fUnit, fLen + 0.3)} color="#fb7185" small>
                F
              </ObjLabel>
            </>
          )}
        </SceneCanvas>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <div className="space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-[12px] font-bold text-dim">
              <span>{t('phys.charge')}</span>
              <span className="text-ink">{fmt(q, 1)}</span>
            </div>
            <input type="range" min={-5} max={5} step={0.5} value={q} onChange={(e) => setQ(Number(e.target.value))} aria-label={t('phys.charge')} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[12px] font-bold text-dim">
              <span>{t('phys.speed')}</span>
              <span className="text-ink">{fmt(speed, 1)}</span>
            </div>
            <input type="range" min={0} max={10} step={0.5} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label={t('phys.speed')} />
          </div>
          <div>
            <div className="mb-1 text-[12px] font-bold text-dim">{t('phys.vdir')}</div>
            <div className="flex gap-1.5">
              {V_DIRS.map((_, i) => (
                <button key={i} type="button" className={`chip ${vDirIdx === i ? 'chip-active' : ''}`} onClick={() => setVDirIdx(i)}>
                  {['+x', '+y', '+z'][i]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="mb-1 text-[12px] font-bold text-dim">{t('phys.bfield')} B</div>
            <div className="flex flex-wrap gap-1.5">
              {B_PRESETS.map((bp, i) => (
                <button
                  key={i}
                  type="button"
                  className={`chip ${preset === i ? 'chip-active' : ''}`}
                  onClick={() => {
                    setPreset(i)
                    setB(bp)
                  }}
                >
                  ({bp.map((x) => fmt(x, 1)).join(', ')}) T
                </button>
              ))}
            </div>
            <div className="mt-2">
              <VectorInput value={B} step={0.1} onChange={setB} />
            </div>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="tex-block rounded-xl border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-3 py-2">
            <TeX block>{'\\vec{F} = q\\,(\\vec{v}\\times\\vec{B})'}</TeX>
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">v × B</div>
            <div className="mt-1 font-mono text-[14px] font-semibold text-ink" style={{ direction: 'ltr' }}>
              ({cross(v, B).map((x) => fmt(x, 3)).join(', ')})
            </div>
          </div>
          <div className="rounded-xl border border-[color-mix(in_srgb,var(--bad)_35%,transparent)] bg-[color-mix(in_srgb,var(--bad)_10%,transparent)] px-3 py-2.5">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--bad)]">{t('phys.forceResult')}</div>
            <div className="mt-1 font-mono text-[14px] font-semibold text-ink" style={{ direction: 'ltr' }}>
              F = ({F.map((x) => fmt(x, 3)).join(', ')}) μN
            </div>
            <div className="mt-0.5 text-[13px] font-bold text-[var(--bad)]">{t('phys.forceMag', { n: fmt(fMag, 2) })}</div>
          </div>
          {angleDeg !== null && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2 text-[12.5px] font-semibold text-dim">
              {t('phys.angleVB')}: {fmt(angleDeg, 0)}°
            </div>
          )}
          {parallelWarn && (
            <div className="rounded-xl border border-[color-mix(in_srgb,var(--warn)_50%,transparent)] bg-[color-mix(in_srgb,var(--warn)_12%,transparent)] px-3 py-2 text-[12.5px] font-bold text-[var(--warn)]">
              ⚠ {t('phys.parallelZero')}
            </div>
          )}
        </div>
      </div>
    </Panel>
  )
}

/** Field indicator arrows laid out on a grid */
function BFieldArrows({ B }: { B: Vec3 }) {
  const m = magnitude(B)
  if (m < 1e-6) return null
  const u = normalize(B)!
  const len = 1.1
  const arrows: Vec3[] = []
  for (let x = -3; x <= 3; x += 2) {
    for (let y = -3; y <= 3; y += 2) {
      arrows.push([x, y, 0])
    }
  }
  return (
    <group>
      {arrows.map((p, i) => (
        <group key={i}>
          <mesh position={p}>
            <sphereGeometry args={[0.045, 8, 8]} />
            <meshBasicMaterial color="#818cf8" transparent opacity={0.7} />
          </mesh>
          <ArrowVec
            from={p}
            to={[p[0] + u[0] * len, p[1] + u[1] * len, p[2] + u[2] * len]}
            color="#818cf8"
            width={0.02}
            opacity={0.6}
            emissive={0.1}
          />
        </group>
      ))}
    </group>
  )
}

/** A charge animated along its velocity direction, wrapping around */
function MovingCharge({ v, q }: { v: Vec3; q: number }) {
  const ref = useRef<THREE.Group>(null)
  const posRef = useRef<Vec3>([-2, -2, 0])
  const step = useMemo(() => {
    const m = magnitude(v)
    if (m < 1e-9) return [0, 0, 0] as Vec3
    return scale(v, 0.35 / m) as Vec3
  }, [v])

  useFrame((_, dt) => {
    if (!ref.current) return
    const d = Math.min(dt, 0.05)
    const p = posRef.current
    const next: Vec3 = [p[0] + step[0] * d * 10, p[1] + step[1] * d * 10, p[2] + step[2] * d * 10]
    if (Math.abs(next[0]) > 4 || Math.abs(next[1]) > 4 || Math.abs(next[2]) > 4) {
      posRef.current = [-2, -2, 0]
    } else {
      posRef.current = next
    }
    ref.current.position.set(posRef.current[0], posRef.current[1], posRef.current[2])
  })

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.22, 18, 18]} />
        <meshStandardMaterial
          color={q >= 0 ? '#f472b6' : '#60a5fa'}
          emissive={q >= 0 ? '#f472b6' : '#60a5fa'}
          emissiveIntensity={0.7}
          roughness={0.3}
        />
      </mesh>
      <ObjLabel position={[0, 0.5, 0]} color={q >= 0 ? '#f472b6' : '#60a5fa'} small>
        {q >= 0 ? `+${fmt(q, 1)} μC` : `${fmt(q, 1)} μC`}
      </ObjLabel>
    </group>
  )
}
