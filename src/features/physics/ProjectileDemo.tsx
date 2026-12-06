import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { SceneCanvas } from '@/components/three/SceneCanvas'
import { Grids } from '@/components/three/Axes3D'
import { ArrowVec } from '@/components/three/ArrowVec'
import { ObjLabel } from '@/components/three/ObjLabel'
import { TeX } from '@/components/ui/TeX'
import { Panel } from '@/components/ui/Panel'
import { Button } from '@/components/ui/Button'
import { add, scale } from '@/mathematics/vectorOperations'
import { fmt } from '@/mathematics/vectorValidation'
import { useT } from '@/localization'
import { Play, RotateCcw } from 'lucide-react'

const G = 9.8

/** Projectile motion with velocity + acceleration vectors along the trajectory */
export function ProjectileDemo() {
  const t = useT()
  const [speed, setSpeed] = useState(12)
  const [angle, setAngle] = useState(45)
  const [playing, setPlaying] = useState(true)
  const [runId, setRunId] = useState(0)

  const rad = (angle * Math.PI) / 180
  // z-up convention: height = z
  const v0: [number, number, number] = [speed * Math.cos(rad), 0, speed * Math.sin(rad)]
  const tFlight = (v0[2] + Math.sqrt(v0[2] ** 2 + 0)) / G // launched from ground
  const range = v0[0] * tFlight
  const hMax = v0[2] ** 2 / (2 * G)

  // trajectory points
  const traj = useMemo(() => {
    const pts: Array<[number, number, number]> = []
    const steps = 60
    for (let i = 0; i <= steps; i++) {
      const tt = (i / steps) * tFlight
      pts.push([v0[0] * tt, 0, v0[2] * tt - 0.5 * G * tt * tt])
    }
    return pts
  }, [v0, tFlight])

  return (
    <Panel className="overflow-hidden p-0">
      <div className="border-b border-[var(--border)] px-4 py-3">
        <h3 className="font-khmer text-[15px] font-bold text-ink">{t('phys.demoTitle2')}</h3>
        <p className="mt-0.5 text-[12.5px] text-dim">{t('phys.demoSub2')}</p>
      </div>
      <div className="h-[340px]">
        <SceneCanvas extent={12} cameraPosition={[2, 20, 6]}>
          <Grids extent={12} xz={false} xy={true} yz={false} />
          <GroundLine />
          <Line points={traj} color="#fbbf24" lineWidth={2} dashed dashSize={0.3} gapSize={0.2} transparent opacity={0.7} />
          <Ball runId={runId} playing={playing} v0={v0} tFlight={tFlight} />
          {/* apex + range markers */}
          <mesh position={[v0[0] * (tFlight / 2), 0, hMax]}>
            <sphereGeometry args={[0.08, 10, 10]} />
            <meshBasicMaterial color="#a78bfa" />
          </mesh>
          <mesh position={[range, 0, 0]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshBasicMaterial color="#34d399" />
          </mesh>
          <ObjLabel position={[range, 0, 0.5]} color="#34d399" small>
            {t('phys.range')}: {fmt(range, 1)} m
          </ObjLabel>
        </SceneCanvas>
      </div>
      <div className="grid gap-4 p-4 sm:grid-cols-2">
        <div className="space-y-3">
          <div>
            <div className="mb-1 flex justify-between text-[12px] font-bold text-dim">
              <span>{t('phys.launchSpeed')}</span>
              <span className="text-ink">{fmt(speed, 0)}</span>
            </div>
            <input type="range" min={4} max={25} step={1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label={t('phys.launchSpeed')} />
          </div>
          <div>
            <div className="mb-1 flex justify-between text-[12px] font-bold text-dim">
              <span>{t('phys.launchAngle')}</span>
              <span className="text-ink">{angle}</span>
            </div>
            <input type="range" min={10} max={80} step={1} value={angle} onChange={(e) => setAngle(Number(e.target.value))} aria-label={t('phys.launchAngle')} />
          </div>
          <div className="flex gap-2">
            <Button size="sm" onClick={() => setPlaying((p) => !p)}>
              {playing ? <RotateCcw size={14} /> : <Play size={14} />} {playing ? t('phys.restart') : t('phys.play')}
            </Button>
            <Button size="sm" onClick={() => setRunId((r) => r + 1)}>
              <Play size={14} /> {t('phys.restart')}
            </Button>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="tex-block rounded-xl border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-3 py-2">
            <TeX block>{'\\vec{r}(t) = \\vec{v}_0 t + \\tfrac{1}{2}\\vec{g}t^2'}</TeX>
            <TeX block>{'\\vec{a} = (0,\\ 0,\\ -g),\\quad g = 9.8\\ \\mathrm{m/s^2}'}</TeX>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <MiniStat label={t('phys.range')} value={`${fmt(range, 1)} m`} />
            <MiniStat label={t('phys.maxHeight')} value={`${fmt(hMax, 1)} m`} />
            <MiniStat label={t('phys.flightTime')} value={`${fmt(tFlight, 2)} s`} />
          </div>
        </div>
      </div>
    </Panel>
  )
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-2 py-2 text-center">
      <div className="text-[9.5px] font-bold uppercase tracking-wide text-dim">{label}</div>
      <div className="mt-0.5 text-[13px] font-extrabold text-ink tabular-nums">{value}</div>
    </div>
  )
}

function GroundLine() {
  return <Line points={[[-12, 0, 0], [14, 0, 0]]} color="#94a3b8" lineWidth={1.4} transparent opacity={0.6} />
}

function Ball({
  runId,
  playing,
  v0,
  tFlight,
}: {
  runId: number
  playing: boolean
  v0: [number, number, number]
  tFlight: number
}) {
  const ref = useRef<THREE.Group>(null)
  const tRef = useRef(0)
  const lastRun = useRef(runId)

  if (lastRun.current !== runId) {
    tRef.current = 0
    lastRun.current = runId
  }

  useFrame((_, dt) => {
    if (!ref.current) return
    if (playing) {
      tRef.current += Math.min(dt, 0.05)
      if (tRef.current > tFlight) tRef.current = 0
    }
    const tt = tRef.current
    const pos = add(scale(v0, tt), [0, 0, -0.5 * G * tt * tt])
    ref.current.position.set(pos[0], pos[1], Math.max(0, pos[2]))
  })

  const tNow = tRef.current
  const vel: [number, number, number] = [v0[0], 0, v0[2] - G * tNow]
  void vel

  return (
    <group ref={ref}>
      <mesh>
        <sphereGeometry args={[0.22, 18, 18]} />
        <meshStandardMaterial color="#f472b6" emissive="#f472b6" emissiveIntensity={0.6} roughness={0.3} />
      </mesh>
      <BallVectors v0={v0} tRef={tRef} />
    </group>
  )
}

/** Velocity (green) and gravity (rose) arrows following the ball */
function BallVectors({ v0, tRef }: { v0: [number, number, number]; tRef: { current: number } }) {
  const vRef = useRef<THREE.Group>(null)
  useFrame(() => {
    if (!vRef.current) return
    const tt = tRef.current
    const vel: [number, number, number] = [v0[0], 0, v0[2] - G * tt]
    const m = Math.hypot(vel[0], vel[1], vel[2])
    if (m > 0.01) {
      vRef.current.position.set(0, 0, 0)
      const q = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(vel[0] / m, vel[1] / m, vel[2] / m),
      )
      vRef.current.quaternion.copy(q)
      const len = Math.min(2.4, m * 0.25)
      vRef.current.scale.set(1, 1, len)
    }
  })
  return (
    <group ref={vRef}>
      {/* arrow drawn along +Z then rotated/scaled */}
      <mesh position={[0, 0, 0.4]}>
        <cylinderGeometry args={[0.035, 0.035, 0.8, 8]} />
        <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.9]}>
        <coneGeometry args={[0.09, 0.24, 10]} />
        <meshStandardMaterial color="#34d399" emissive="#34d399" emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}

export { G }
