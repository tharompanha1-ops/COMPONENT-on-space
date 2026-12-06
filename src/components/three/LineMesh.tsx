import { useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import { useScene } from '@/state/sceneStore'
import { magnitude, normalize, sub } from '@/mathematics/vectorOperations'
import { resolveLineEndpoints } from '@/mathematics/sceneMath'
import type { LineObj } from '@/types'
import { ObjLabel } from './ObjLabel'

/** An infinite mathematical line drawn through two points */
export function LineMesh({ line, unit }: { line: LineObj; unit: number }) {
  const points = useScene((s) => s.points)
  const selected = useScene((s) => s.selectedId === line.id)
  const showLabels = useScene((s) => s.showLabels)

  const { from, to, dirUnit } = useMemo(() => {
    const { from, to } = resolveLineEndpoints(line, points)
    const d = sub(to, from)
    const dirUnit = normalize(d)
    return { from, to, dirUnit }
  }, [line, points])

  if (!line.visible) return null
  if (!dirUnit || magnitude(sub(to, from)) < 1e-9) {
    return (
      <mesh position={from}>
        <sphereGeometry args={[0.1 * unit, 12, 12]} />
        <meshStandardMaterial color={line.color} emissive={line.color} emissiveIntensity={0.5} />
      </mesh>
    )
  }

  const ext = 30 * unit
  const a: [number, number, number] = [
    from[0] - dirUnit[0] * ext,
    from[1] - dirUnit[1] * ext,
    from[2] - dirUnit[2] * ext,
  ]
  const b: [number, number, number] = [
    to[0] + dirUnit[0] * ext,
    to[1] + dirUnit[1] * ext,
    to[2] + dirUnit[2] * ext,
  ]

  const mid: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.35 * unit, (from[2] + to[2]) / 2]

  return (
    <group>
      <Line
        points={[a, b]}
        color={line.color}
        lineWidth={selected ? 2.6 : 1.8}
        dashed={line.dashed}
        dashSize={0.4 * unit}
        gapSize={0.25 * unit}
        transparent
        opacity={0.95}
      />
      {/* defining point markers */}
      {[from, to].map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.11 * unit, 14, 14]} />
          <meshStandardMaterial color={line.color} emissive={line.color} emissiveIntensity={0.6} roughness={0.3} />
        </mesh>
      ))}
      {showLabels && (
        <ObjLabel position={mid} color={line.color} highlighted={selected}>
          <b>{line.name}</b>
        </ObjLabel>
      )}
    </group>
  )
}

export const _unusedThree = THREE
