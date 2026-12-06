import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { SceneCanvas } from '@/components/three/SceneCanvas'
import { Axes3D, Grids } from '@/components/three/Axes3D'
import { ArrowVec } from '@/components/three/ArrowVec'
import { ArcBetween, ComponentAxes, DashedSegments, RightAngleMarker, ShadedQuad } from '@/components/three/sceneExtras'
import { ObjLabel } from '@/components/three/ObjLabel'
import { PointSprite } from './PointSprite'
import type { Vec3 } from '@/types'

export interface ArrowSpec {
  from: Vec3
  to: Vec3
  color: string
  label?: string
  dashed?: boolean
  width?: number
}

export interface SimpleVecSceneProps {
  vectors: ArrowSpec[]
  dashedSegs?: Array<[Vec3, Vec3]>
  arc?: { center: Vec3; a: Vec3; b: Vec3; radius: number; color: string }
  quad?: { origin: Vec3; a: Vec3; b: Vec3; color: string; opacity?: number }
  components?: { origin: Vec3; v: Vec3 }
  rightAngle?: { corner: Vec3; da: Vec3; db: Vec3 }
  points?: Array<{ pos: Vec3; color: string; label?: string }>
  labels?: Array<{ pos: Vec3; text: string; color?: string }>
  planeMesh?: { point: Vec3; normal: Vec3; color: string }
  infiniteLine?: { through: Vec3; dir: Vec3; color: string }
  extent?: number
  camera?: [number, number, number]
}

export const VIZ_COLORS = {
  blue: '#3b82f6',
  cyan: '#22d3ee',
  violet: '#a78bfa',
  green: '#34d399',
  amber: '#fbbf24',
  rose: '#fb7185',
  gray: '#94a3b8',
} as const

function DashedSeg({ from, to, color }: { from: Vec3; to: Vec3; color: string }) {
  return <Line points={[from, to]} color={color} lineWidth={1.6} dashed dashSize={0.18} gapSize={0.12} transparent opacity={0.9} />
}

function PlaneOnly({ point, normal, color, extent }: { point: Vec3; normal: Vec3; color: string; extent: number }) {
  const R = extent * 1.3
  const q = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, 1),
    new THREE.Vector3(normal[0], normal[1], normal[2]),
  )
  return (
    <mesh position={point} quaternion={q}>
      <planeGeometry args={[R * 2, R * 2]} />
      <meshBasicMaterial color={color} transparent opacity={0.2} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  )
}

function InfiniteLine({ through, dir, color, extent }: { through: Vec3; dir: Vec3; color: string; extent: number }) {
  const m = Math.hypot(dir[0], dir[1], dir[2]) || 1
  const u: Vec3 = [dir[0] / m, dir[1] / m, dir[2] / m]
  const L = extent * 2.4
  return (
    <Line
      points={[
        [through[0] - u[0] * L, through[1] - u[1] * L, through[2] - u[2] * L],
        [through[0] + u[0] * L, through[1] + u[1] * L, through[2] + u[2] * L],
      ]}
      color={color}
      lineWidth={1.8}
      transparent
      opacity={0.95}
    />
  )
}

/** Generic composition scene used by the calculator preview and all 10 visualization modes */
export function SimpleVecScene({
  vectors,
  dashedSegs,
  arc,
  quad,
  components,
  rightAngle,
  points,
  labels,
  planeMesh,
  infiniteLine,
  extent = 6,
  camera,
}: SimpleVecSceneProps) {
  return (
    <SceneCanvas extent={extent} cameraPosition={camera}>
      <Grids extent={extent} xz={true} xy={false} yz={false} />
      <Axes3D extent={extent} showTicks={false} />
      <group>
        {planeMesh && <PlaneOnly point={planeMesh.point} normal={planeMesh.normal} color={planeMesh.color} extent={extent} />}
        {infiniteLine && <InfiniteLine through={infiniteLine.through} dir={infiniteLine.dir} color={infiniteLine.color} extent={extent} />}
        {quad && <ShadedQuad origin={quad.origin} a={quad.a} b={quad.b} color={quad.color} opacity={quad.opacity} />}
        {dashedSegs && <DashedSegments points={dashedSegs} color={VIZ_COLORS.gray} />}
        {arc && <ArcBetween center={arc.center} a={arc.a} b={arc.b} radius={arc.radius} color={arc.color} />}
        {components && <ComponentAxes origin={components.origin} v={components.v} unit={extent / 10} />}
        {rightAngle && <RightAngleMarker corner={rightAngle.corner} da={rightAngle.da} db={rightAngle.db} />}
        {vectors.map((v, i) =>
          v.dashed ? (
            <DashedSeg key={i} from={v.from} to={v.to} color={v.color} />
          ) : (
            <group key={i}>
              <ArrowVec from={v.from} to={v.to} color={v.color} width={v.width ?? 0.06} />
              {v.label && (
                <ObjLabel
                  position={[(v.from[0] + v.to[0]) / 2, (v.from[1] + v.to[1]) / 2 + 0.3, (v.from[2] + v.to[2]) / 2]}
                  color={v.color}
                  small
                >
                  {v.label}
                </ObjLabel>
              )}
            </group>
          ),
        )}
        {points?.map((p, i) => <PointSprite key={i} pos={p.pos} color={p.color} label={p.label} />)}
        {labels?.map((l, i) => (
          <ObjLabel key={i} position={l.pos} color={l.color} small>
            {l.text}
          </ObjLabel>
        ))}
      </group>
    </SceneCanvas>
  )
}
