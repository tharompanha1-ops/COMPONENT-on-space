import { useMemo } from 'react'
import * as THREE from 'three'
import { Line } from '@react-three/drei'
import { useScene } from '@/state/sceneStore'
import { resolvePlaneAnchor } from '@/mathematics/sceneMath'
import type { PlaneObj } from '@/types'
import { ArrowVec } from './ArrowVec'
import { ObjLabel } from './ObjLabel'

/** Translucent mathematical plane with border, normal arrow and label */
export function PlaneMesh({ plane, unit, extent }: { plane: PlaneObj; unit: number; extent: number }) {
  const points = useScene((s) => s.points)
  const selected = useScene((s) => s.selectedId === plane.id)
  const showLabels = useScene((s) => s.showLabels)

  const { point, normal, quaternion, corners } = useMemo(() => {
    const { point, normal } = resolvePlaneAnchor(plane, points)
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      new THREE.Vector3(normal[0], normal[1], normal[2]),
    )
    const R = extent * 1.4
    const corners: Array<[number, number, number]> = [
      [-R, -R, 0],
      [R, -R, 0],
      [R, R, 0],
      [-R, R, 0],
    ]
    return { point, normal, quaternion: q, corners }
  }, [plane, points, extent])

  if (!plane.visible) return null

  const labelPos: [number, number, number] = [
    point[0] + normal[0] * 1.1 * unit,
    point[1] + normal[1] * 1.1 * unit + 0.3 * unit,
    point[2] + normal[2] * 1.1 * unit,
  ]
  const normalEnd: [number, number, number] = [
    point[0] + normal[0] * 2.2 * unit,
    point[1] + normal[1] * 2.2 * unit,
    point[2] + normal[2] * 2.2 * unit,
  ]

  return (
    <group>
      {/* translucent plane */}
      <mesh position={point} quaternion={quaternion}>
        <planeGeometry args={[extent * 2.8, extent * 2.8]} />
        <meshBasicMaterial
          color={plane.color}
          transparent
          opacity={selected ? 0.3 : 0.18}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* border */}
      <Line
        points={corners.concat([corners[0]]).map((c) => {
          // rotate corner by quaternion and translate by point
          const v = new THREE.Vector3(...c).applyQuaternion(quaternion)
          return [point[0] + v.x, point[1] + v.y, point[2] + v.z] as [number, number, number]
        })}
        color={plane.color}
        lineWidth={selected ? 2.4 : 1.5}
        transparent
        opacity={0.8}
      />
      {/* anchor point */}
      <mesh position={point}>
        <sphereGeometry args={[0.12 * unit, 14, 14]} />
        <meshStandardMaterial color={plane.color} emissive={plane.color} emissiveIntensity={0.6} roughness={0.3} />
      </mesh>
      {/* normal arrow */}
      <ArrowVec from={point} to={normalEnd} color={plane.color} width={0.05 * unit} emissive={0.6} />
      {showLabels && (
        <ObjLabel position={labelPos} color={plane.color} highlighted={selected}>
          <b>{plane.name}</b>
        </ObjLabel>
      )}
    </group>
  )
}
