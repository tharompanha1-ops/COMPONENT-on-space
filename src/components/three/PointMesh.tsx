import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useScene } from '@/state/sceneStore'
import { fmtVec } from '@/mathematics/vectorValidation'
import { ObjLabel } from './ObjLabel'

/**
 * A draggable point with premium animation:
 *  • spawn — springs from zero with an elastic overshoot
 *  • idle  — gentle hover bob + soft pulse
 *  • select — scale pop + faster pulse
 *  • drag  — squash & stretch toward motion
 */
export function PointMesh({ id, unit, onPointerDown }: { id: string; unit: number; onPointerDown?: (id: string, e: PointerEvent) => void }) {
  const point = useScene((s) => s.points.find((p) => p.id === id))
  const selected = useScene((s) => s.selectedId === id)
  const dragging = useScene((s) => s.draggingPointId === id)
  const showLabels = useScene((s) => s.showLabels)

  const spring = useRef({ scale: 0 }) // animated scale (spawn + selection)
  const vel = useRef(0)
  const born = useRef(performance.now())

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const target = selected ? 1.35 : 1
    // critically-damped-ish spring toward target scale
    const k = selected ? 42 : 30
    const damp = 8.5
    const a = (target - spring.current.scale) * k - vel.current * damp
    vel.current += a * dt
    spring.current.scale += vel.current * dt
    const mesh = meshRef.current
    if (mesh) {
      const age = (performance.now() - born.current) / 1000
      const spawn = Math.min(age / 0.45, 1)
      const elastic = spawn < 1 ? 1 + Math.sin(spawn * Math.PI) * 0.35 * (1 - spawn) : 1
      const bob = Math.sin(t * 2 + t) * 0.04 * unit
      const pulse = selected ? 1 + Math.sin(t * 5) * 0.08 : 1 + Math.sin(t * 2.2) * 0.03
      const squash = dragging ? 1.18 : 1
      const s = Math.max(spring.current.scale, 0.001) * elastic * pulse * squash * spawn
      mesh.scale.setScalar(s)
      mesh.position.y = bob
    }
  })

  const meshRef = useRef<THREE.Mesh>(null)

  if (!point || !point.visible) return null

  const r = 0.11 * unit

  return (
    <group position={point.position}>
      <mesh
        ref={meshRef}
        onPointerDown={
          onPointerDown
            ? (e) => {
                e.stopPropagation()
                onPointerDown(id, e.nativeEvent)
              }
            : undefined
        }
      >
        <sphereGeometry args={[r, 20, 20]} />
        <meshStandardMaterial
          color={point.color}
          emissive={point.color}
          emissiveIntensity={selected ? 0.95 : 0.45}
          roughness={0.3}
          metalness={0.15}
        />
      </mesh>
      {/* invisible generous hit target for touch */}
      <mesh
        onPointerDown={
          onPointerDown
            ? (e) => {
                e.stopPropagation()
                onPointerDown(id, e.nativeEvent)
              }
            : undefined
        }
      >
        <sphereGeometry args={[Math.max(0.4 * unit, r * 2.6), 8, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {(selected || dragging || showLabels) && (
        <ObjLabel position={[0, r + 0.3 * unit, 0]} color={point.color} highlighted={selected || dragging}>
          <span>
            <b>{point.name}</b>
            <span className="ml-1.5 opacity-85">{fmtVec(point.position)}</span>
          </span>
        </ObjLabel>
      )}
    </group>
  )
}
