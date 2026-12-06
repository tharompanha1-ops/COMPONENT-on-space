import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useScene } from '@/state/sceneStore'
import { Axes3D, Grids, UnitVectors } from './Axes3D'
import { PointMesh } from './PointMesh'
import { VectorMesh } from './VectorMesh'
import { LineMesh } from './LineMesh'
import { PlaneMesh } from './PlaneMesh'
import { bridge } from './bridge'
import { beginPointDrag, DragApplier, PointerInteractions } from './interactions'

/** Renders the whole coordinate environment + every scene object */
export function SceneObjects() {
  const points = useScene((s) => s.points)
  const vectors = useScene((s) => s.vectors)
  const lines = useScene((s) => s.lines)
  const planes = useScene((s) => s.planes)
  const gridExtent = useScene((s) => s.gridExtent)
  const gridXZ = useScene((s) => s.gridXZ)
  const gridXY = useScene((s) => s.gridXY)
  const gridYZ = useScene((s) => s.gridYZ)
  const tool = useScene((s) => s.tool)

  const unit = gridExtent / 10
  const rootRef = useRef<THREE.Group>(null)

  useEffect(() => {
    bridge.objectsRoot = rootRef.current
    return () => {
      bridge.objectsRoot = null
    }
  }, [])

  const onPointDown = (id: string, e: PointerEvent) => {
    void e
    if (tool === 'move') beginPointDrag(id)
  }

  return (
    <group>
      <Grids extent={gridExtent} xy={gridXY} xz={gridXZ} yz={gridYZ} />
      {/* axis tick numbers stay visible — the labels toggle only affects object labels */}
      <Axes3D extent={gridExtent} showTicks />
      {/* unit vectors î ĵ k̂ always visible in the 3D scene */}
      <UnitVectors />

      <group ref={rootRef}>
        {planes.map((p) => (
          <group key={p.id} userData={{ objectId: { id: p.id, type: 'plane' } }}>
            <PlaneMesh plane={p} unit={unit} extent={gridExtent} />
          </group>
        ))}
        {lines.map((l) => (
          <group key={l.id} userData={{ objectId: { id: l.id, type: 'line' } }}>
            <LineMesh line={l} unit={unit} />
          </group>
        ))}
        {vectors.map((v) => (
          <group key={v.id} userData={{ objectId: { id: v.id, type: 'vector' } }}>
            <VectorMesh vector={v} unit={unit} />
          </group>
        ))}
        {points.map((p) => (
          <group key={p.id} userData={{ objectId: { id: p.id, type: 'point' } }}>
            <PointMesh id={p.id} unit={unit} onPointerDown={onPointDown} />
          </group>
        ))}
      </group>

      <PointerInteractions />
      <DragApplier />
    </group>
  )
}
