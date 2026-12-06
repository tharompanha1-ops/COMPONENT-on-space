import { useMemo } from 'react'
import * as THREE from 'three'
import { magnitude, normalize } from '@/mathematics/vectorOperations'
import type { Vec3 } from '@/types'

/**
 * 3D arrow: cylinder shaft + cone head, oriented from `from` to `to`.
 * Used for vectors, normals, force/velocity arrows etc.
 */
export function ArrowVec({
  from,
  to,
  color,
  width = 0.055,
  opacity = 1,
  headScale = 1,
  emissive = 0.4,
}: {
  from: Vec3
  to: Vec3
  color: string
  width?: number
  opacity?: number
  headScale?: number
  emissive?: number
}) {
  const len = magnitude([to[0] - from[0], to[1] - from[1], to[2] - from[2]])
  const dir = normalize([to[0] - from[0], to[1] - from[1], to[2] - from[2]])
  const quaternion = useMemo(() => {
    const q = new THREE.Quaternion()
    if (dir) q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir))
    return q
  }, [dir])

  if (len < 1e-6 || !dir) {
    // degenerate: render a small marker sphere
    return (
      <mesh position={to}>
        <sphereGeometry args={[width * 1.6, 12, 12]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissive} roughness={0.35} />
      </mesh>
    )
  }

  const headLen = Math.min(0.42 * headScale, len * 0.38)
  const shaftLen = len - headLen
  const r = width

  return (
    <group position={from} quaternion={quaternion}>
      <mesh position={[0, shaftLen / 2, 0]}>
        <cylinderGeometry args={[r, r, shaftLen, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emissive}
          roughness={0.35}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
      <mesh position={[0, shaftLen + headLen / 2, 0]}>
        <coneGeometry args={[r * 2.0 * headScale, headLen, 14]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={emissive}
          roughness={0.35}
          metalness={0.1}
          transparent={opacity < 1}
          opacity={opacity}
        />
      </mesh>
    </group>
  )
}
