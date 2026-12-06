import { ObjLabel } from '@/components/three/ObjLabel'

/** Small sphere marker with optional label */
export function PointSprite({ pos, color, label }: { pos: [number, number, number]; color: string; label?: string }) {
  return (
    <group position={pos}>
      <mesh>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.5} roughness={0.3} />
      </mesh>
      {label && (
        <ObjLabel position={[0, 0.4, 0]} color={color} small>
          <b>{label}</b>
        </ObjLabel>
      )}
    </group>
  )
}
