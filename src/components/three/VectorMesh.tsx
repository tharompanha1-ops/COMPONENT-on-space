import { useMemo } from 'react'
import { useScene } from '@/state/sceneStore'
import { magnitude, sub } from '@/mathematics/vectorOperations'
import { resolveVectorEndpoints } from '@/mathematics/sceneMath'
import { fmt } from '@/mathematics/vectorValidation'
import type { VectorObj, PointObj } from '@/types'
import { ArrowVec } from './ArrowVec'
import { ObjLabel } from './ObjLabel'

export function VectorMesh({ vector, unit }: { vector: VectorObj; unit: number }) {
  const points = useScene((s) => s.points)
  const selected = useScene((s) => s.selectedId === vector.id)
  const showLabels = useScene((s) => s.showLabels)

  const { from, to } = useMemo(() => resolveVectorEndpoints(vector, points), [vector, points])

  if (!vector.visible) return null
  const len = magnitude(sub(to, from))
  const d = sub(to, from)
  const mid: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 0.3 * unit, (from[2] + to[2]) / 2]

  return (
    <group>
      <ArrowVec from={from} to={to} color={vector.color} width={0.038 * Math.max(unit, 0.6)} emissive={selected ? 0.9 : 0.4} />
      {/* label: while selected (tap) or via Setup toggle — same single-line style as points */}
      {(showLabels || selected) && (
        <ObjLabel position={mid} color={vector.color} highlighted={selected}>
          <span>
            <b>{vector.name}</b>
            {len > 1e-9 && (
              <span className="opacity-85" style={{ direction: 'ltr' }}>
                =({fmt(d[0])}, {fmt(d[1])}, {fmt(d[2])})
              </span>
            )}
          </span>
        </ObjLabel>
      )}
    </group>
  )
}

export function VectorMeshes({ points, unit }: { points: PointObj[]; unit: number }) {
  void points
  void unit
  return null
}
