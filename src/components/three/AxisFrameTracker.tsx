import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * High-frequency axis-direction data, kept OUT of React state (bridge pattern):
 * each entry is the world axis unit vector expressed in camera space.
 *  dx, dy  — normalized screen direction (CSS pixels: x right, y down)
 *  facing  — |z| in camera space: 0 = flat in the picture plane, 1 = pointing at/away from viewer
 */
export type AxisChipState = { dx: number; dy: number; facing: number }

export const axisFrameState: Record<'x' | 'y' | 'z', AxisChipState> = {
  x: { dx: 1, dy: 0, facing: 0 },
  y: { dx: 0, dy: -1, facing: 0 },
  z: { dx: 0, dy: 1, facing: 0 },
}

const AXES: Array<['x' | 'y' | 'z', THREE.Vector3]> = [
  ['x', new THREE.Vector3(1, 0, 0)],
  ['y', new THREE.Vector3(0, 1, 0)],
  ['z', new THREE.Vector3(0, 0, 1)],
]

const invQ = new THREE.Quaternion()
const v = new THREE.Vector3()

/** Runs inside <Canvas>: projects world axes into screen space every frame */
export function AxisFrameTracker() {
  useFrame(({ camera }) => {
    invQ.copy(camera.quaternion).invert()
    for (const [key, axis] of AXES) {
      v.copy(axis).applyQuaternion(invQ)
      const l = Math.hypot(v.x, -v.y) || 1e-6
      const s = axisFrameState[key]
      s.dx = v.x / l
      s.dy = -v.y / l
      s.facing = Math.min(1, Math.abs(v.z))
    }
  })
  return null
}
