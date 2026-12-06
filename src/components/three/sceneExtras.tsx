import { useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import type { Vec3 } from '@/types'
import { add, magnitude, scale, sub } from '@/mathematics/vectorOperations'

/** Great-circle style arc between the tips of two vectors from a common center */
export function ArcBetween({
  center,
  a,
  b,
  radius,
  color,
  segments = 32,
  lineWidth = 1.6,
}: {
  center: Vec3
  a: Vec3
  b: Vec3
  radius: number
  color: string
  segments?: number
  lineWidth?: number
}) {
  const points = useMemo(() => {
    const u = new THREE.Vector3(a[0] - center[0], a[1] - center[1], a[2] - center[2]).normalize()
    const v = new THREE.Vector3(b[0] - center[0], b[1] - center[1], b[2] - center[2]).normalize()
    const omega = u.angleTo(v)
    const sinO = Math.sin(omega)
    const pts: Array<[number, number, number]> = []
    for (let i = 0; i <= segments; i++) {
      const t = i / segments
      let p: THREE.Vector3
      if (sinO < 1e-9) {
        p = u.clone()
      } else {
        p = u
          .clone()
          .multiplyScalar(Math.sin((1 - t) * omega) / sinO)
          .add(v.clone().multiplyScalar(Math.sin(t * omega) / sinO))
          .normalize()
      }
      pts.push([
        center[0] + p.x * radius,
        center[1] + p.y * radius,
        center[2] + p.z * radius,
      ])
    }
    return pts
  }, [center, a, b, radius, segments])

  return <Line points={points} color={color} lineWidth={lineWidth} transparent opacity={0.9} />
}

/** Translucent quad from origin spanning vectors a and b (parallelogram area) */
export function ShadedQuad({
  origin,
  a,
  b,
  color,
  opacity = 0.22,
}: {
  origin: Vec3
  a: Vec3
  b: Vec3
  color: string
  opacity?: number
}) {
  const corners = useMemo(() => {
    const o = origin
    const pa = add(o, a)
    const pb = add(o, b)
    const pab = add(add(o, a), b)
    return [o, pa, pab, pb] as Array<[number, number, number]>
  }, [origin, a, b])

  return (
    <group>
      <mesh>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(corners.flat()), 3]}
          />
          <bufferAttribute attach="index" args={[new Uint32Array([0, 1, 2, 0, 2, 3]), 1]} />
        </bufferGeometry>
        <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <Line points={[...corners, corners[0]]} color={color} lineWidth={1.2} transparent opacity={0.55} />
    </group>
  )
}

/** Small square marking a right angle at `corner` between directions da and db */
export function RightAngleMarker({
  corner,
  da,
  db,
  size = 0.35,
  color = '#94a3b8',
}: {
  corner: Vec3
  da: Vec3
  db: Vec3
  size?: number
  color?: string
}) {
  const points = useMemo(() => {
    const ua = new THREE.Vector3(...da).normalize()
    const ub = new THREE.Vector3(...db).normalize()
    if (!Number.isFinite(ua.x) || !Number.isFinite(ub.x)) return []
    const s = size
    const p1 = new THREE.Vector3(corner[0], corner[1], corner[2]).add(ua.clone().multiplyScalar(s))
    const p2 = new THREE.Vector3(corner[0], corner[1], corner[2])
      .add(ua.clone().multiplyScalar(s))
      .add(ub.clone().multiplyScalar(s))
    const p3 = new THREE.Vector3(corner[0], corner[1], corner[2]).add(ub.clone().multiplyScalar(s))
    return [
      [p1.x, p1.y, p1.z],
      [p2.x, p2.y, p2.z],
      [p3.x, p3.y, p3.z],
    ] as Array<[number, number, number]>
  }, [corner, da, db, size])

  if (points.length === 0) return null
  return <Line points={points} color={color} lineWidth={1.4} transparent opacity={0.8} />
}

/** Component decomposition: three colored axis-aligned arrows + dashed connector */
export function ComponentAxes({ origin, v, unit }: { origin: Vec3; v: Vec3; unit: number }) {
  const colors = ['#fb7185', '#4ade80', '#60a5fa']
  const parts: Array<Vec3> = [
    [v[0], 0, 0],
    [0, v[1], 0],
    [0, 0, v[2]],
  ]
  return (
    <group>
      {parts.map((p, i) => {
        const end = add(origin, p)
        if (magnitude(p) < 1e-9) return null
        return <ArrowMini key={i} from={origin} to={end} color={colors[i]} unit={unit} />
      })}
      {/* diagonal to tip */}
      <Line
        points={[
          add(origin, [v[0], 0, 0]),
          add(origin, [v[0], v[1], 0]),
          add(origin, v),
        ]}
        color="#94a3b8"
        lineWidth={1.2}
        dashed
        dashSize={0.18}
        gapSize={0.12}
        transparent
        opacity={0.7}
      />
    </group>
  )
}

function ArrowMini({ from, to, color, unit }: { from: Vec3; to: Vec3; color: string; unit: number }) {
  const dir = sub(to, from)
  const len = magnitude(dir)
  if (len < 1e-9) return null
  const u = normalizeSafe(dir)
  const head = Math.min(0.2, len * 0.3)
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...u))
  return (
    <group position={from} quaternion={q}>
      <mesh position={[0, (len - head) / 2, 0]}>
        <cylinderGeometry args={[0.045 * unit, 0.045 * unit, len - head, 10]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
      <mesh position={[0, len - head / 2, 0]}>
        <coneGeometry args={[0.11 * unit, head, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} />
      </mesh>
    </group>
  )
}

function normalizeSafe(v: Vec3): Vec3 {
  const m = magnitude(v)
  return m < 1e-9 ? [0, 1, 0] : scale(v, 1 / m)
}

/** Dashed helper segments (parallelogram construction, tip-to-tail, drop lines) */
export function DashedSegments({ points, color = '#94a3b8' }: { points: Array<[Vec3, Vec3]>; color?: string }) {
  return (
    <group>
      {points.map((seg, i) => (
        <Line
          key={i}
          points={[seg[0], seg[1]]}
          color={color}
          lineWidth={1.2}
          dashed
          dashSize={0.2}
          gapSize={0.14}
          transparent
          opacity={0.75}
        />
      ))}
    </group>
  )
}
