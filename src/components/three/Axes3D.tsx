import { useMemo } from 'react'
import * as THREE from 'three'
import { Grid, Line } from '@react-three/drei'
import { TextSprite } from './TextSprite'
import { ArrowVec } from './ArrowVec'
import { THEME3D, useTheme } from '@/localization/ThemeProvider'

/** Standard textbook convention: x = front/back (red), y = left/right (blue), z = up/down (green) */
const AXIS_COLORS = { x: '#f87171', y: '#60a5fa', z: '#4ade80' } as const
type AxisName = keyof typeof AXIS_COLORS

/**
 * 3D coordinate system: colored axes with arrowheads, tick numbers and
 * x/y/z letters. Extent and tick step derive from the workspace settings.
 */
export function Axes3D({ extent, showTicks }: { extent: number; showTicks: boolean }) {
  const { theme } = useTheme()
  const c = THEME3D[theme]
  const u = extent / 10 // relative unit scale
  const dir = (_km: string, en: string) => en

  const tickStep = useMemo(() => (extent <= 6 ? 1 : extent <= 12 ? 2 : 5), [extent])

  const ticks = useMemo(() => {
    const out: Array<{ pos: [number, number, number]; text: string; axis: 'x' | 'y' | 'z' }> = []
    for (let v = -extent; v <= extent + 1e-9; v += tickStep) {
      const r = Math.round(v * 100) / 100
      if (r === 0) continue
      out.push({ pos: [r, 0, 0], text: String(r), axis: 'x' })
      out.push({ pos: [0, r, 0], text: String(r), axis: 'y' })
      out.push({ pos: [0, 0, r], text: String(r), axis: 'z' })
    }
    return out
  }, [extent, tickStep])

  const tickOffset = 0.22 * u
  // axes visually extend well beyond the measured/tick zone
  const AXT = extent * 14

  return (
    <group>
      {/* infinite floor — faded grid extending to the horizon (visual space is endless;
          drawing & snapping still use the finite coordinate system) */}
      {/* macro depth layer — always-on subtle big-cell grid fading to fog */}
      <Grid
        position={[0, 0, -0.01]}
        rotation={[Math.PI / 2, 0, 0]}
        infiniteGrid
        cellSize={10}
        sectionSize={50}
        cellThickness={0.35}
        sectionThickness={0.9}
        fadeDistance={420}
        fadeStrength={1.4}
        followCamera={false}
        cellColor={c.gridSide}
        sectionColor={c.gridCenter}
      />

      {/* axis lines through origin — solid through the measured zone */}
      <Line points={[[-extent, 0, 0], [extent, 0, 0]]} color={AXIS_COLORS.x} lineWidth={1.6} transparent opacity={0.9} />
      <Line points={[[0, -extent, 0], [0, extent, 0]]} color={AXIS_COLORS.y} lineWidth={1.6} transparent opacity={0.9} />
      <Line points={[[0, 0, -extent], [0, 0, extent]]} color={AXIS_COLORS.z} lineWidth={1.6} transparent opacity={0.9} />

      {/* extended continuations — lighter, ending in arrowheads far beyond the ticks */}
      <Line points={[[extent, 0, 0], [AXT, 0, 0]]} color={AXIS_COLORS.x} lineWidth={1.3} transparent opacity={0.5} />
      <Line points={[[-extent, 0, 0], [-AXT, 0, 0]]} color={AXIS_COLORS.x} lineWidth={1.3} transparent opacity={0.5} />
      <Line points={[[0, extent, 0], [0, AXT, 0]]} color={AXIS_COLORS.y} lineWidth={1.3} transparent opacity={0.5} />
      <Line points={[[0, -extent, 0], [0, -AXT, 0]]} color={AXIS_COLORS.y} lineWidth={1.3} transparent opacity={0.5} />
      <Line points={[[0, 0, extent], [0, 0, AXT]]} color={AXIS_COLORS.z} lineWidth={1.3} transparent opacity={0.5} />
      <Line points={[[0, 0, -extent], [0, 0, -AXT]]} color={AXIS_COLORS.z} lineWidth={1.3} transparent opacity={0.5} />

      {/* arrowheads at the extended positive ends */}
      <mesh position={[AXT, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.09 * u, 0.28 * u, 12]} />
        <meshBasicMaterial color={AXIS_COLORS.x} />
      </mesh>
      <mesh position={[0, AXT, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.09 * u, 0.28 * u, 12]} />
        <meshBasicMaterial color={AXIS_COLORS.y} />
      </mesh>
      <mesh position={[0, 0, AXT]}>
        <coneGeometry args={[0.09 * u, 0.28 * u, 12]} />
        <meshBasicMaterial color={AXIS_COLORS.z} />
      </mesh>

      {/* axis letters + direction words: x front/back · y right/left · z up/down */}
      <TextSprite
        text={`x · ${dir('មុខ', 'front')}`}
        position={[AXT + 1.2 * u, 0.2 * u, 0]}
        color={AXIS_COLORS.x}
        bold
        height={0.42 * u}
      />
      <TextSprite text={dir('ក្រោយ', 'back')} position={[-AXT - 1.2 * u, 0.2 * u, 0]} color={AXIS_COLORS.x} height={0.36 * u} />
      <TextSprite
        text={`y · ${dir('ស្តាំ', 'right')}`}
        position={[0.2 * u, AXT + 1.2 * u, 0]}
        color={AXIS_COLORS.y}
        bold
        height={0.42 * u}
      />
      <TextSprite text={dir('ឆ្វេង', 'left')} position={[0.2 * u, -AXT - 1.2 * u, 0]} color={AXIS_COLORS.y} height={0.36 * u} />
      <TextSprite
        text={`z · ${dir('ខ្ពស់', 'up')}`}
        position={[-0.2 * u, 0, AXT + 1.2 * u]}
        color={AXIS_COLORS.z}
        bold
        height={0.42 * u}
      />
      <TextSprite text={dir('ទាប', 'down')} position={[-0.2 * u, 0, -AXT - 1.2 * u]} color={AXIS_COLORS.z} height={0.36 * u} />

      {/* origin label */}
      <TextSprite text="O" position={[-0.25 * u, -0.3 * u, -0.15 * u]} color={c.originLabel} height={0.38 * u} />

      {/* tick numbers */}
      {showTicks &&
        ticks.map((t, i) => (
          <TextSprite
            key={i}
            text={t.text}
            position={
              t.axis === 'x'
                ? [t.pos[0], -tickOffset, 0]
                : t.axis === 'y'
                  ? [-tickOffset, t.pos[1], 0]
                  : [0, -tickOffset, t.pos[2]]
            }
            color={c.tickLabel}
            height={0.3 * u}
          />
        ))}
    </group>
  )
}

/** Unit vectors î ĵ k̂ drawn at the origin (slim, colored to match their axes) */
export function UnitVectors() {
  const tip = (axis: 0 | 1 | 2): [number, number, number] =>
    axis === 0 ? [1, 0, 0] : axis === 1 ? [0, 1, 0] : [0, 0, 1]
  const names: AxisName[] = ['x', 'y', 'z']
  return (
    <group>
      {([0, 1, 2] as const).map((axis) => (
        <group key={axis}>
          <ArrowVec from={[0, 0, 0]} to={tip(axis)} color={AXIS_COLORS[names[axis]]} width={0.02} headScale={0.55} emissive={0.3} />
          <TextSprite
            text={['î', 'ĵ', 'k̂'][axis]}
            position={[
              tip(axis)[0] + (axis === 0 ? 0.14 : 0),
              tip(axis)[1] + (axis === 1 ? 0.14 : 0),
              tip(axis)[2] + (axis === 2 ? 0.14 : 0),
            ]}
            color={AXIS_COLORS[names[axis]]}
            bold
            height={0.24}
          />
        </group>
      ))}
    </group>
  )
}

/** Grid helpers for the three construction planes — premium infinite floors fading to fog */
export function Grids({ extent, xz = false, xy = false, yz = false }: { extent: number; xz?: boolean; xy?: boolean; yz?: boolean }) {
  const { theme } = useTheme()
  const c = THEME3D[theme]
  const fade = extent * 12
  const wallFade = extent * 9
  return (
    <group>
      {/* floor = XY plane (z-up convention) — normal +Z */}
      {xy && (
        <Grid
          position={[0, 0, -0.02]}
          rotation={[Math.PI / 2, 0, 0]}
          infiniteGrid
          cellSize={1}
          sectionSize={5}
          cellThickness={0.5}
          sectionThickness={1.1}
          fadeDistance={fade}
          fadeStrength={1.1}
          cellColor={c.grid}
          sectionColor={c.gridCenter}
        />
      )}
      {/* wall = XZ plane — normal ±Y */}
      {xz && (
        <Grid
          position={[0, -0.02, 0]}
          infiniteGrid
          cellSize={1}
          sectionSize={5}
          cellThickness={0.38}
          sectionThickness={0.85}
          fadeDistance={wallFade}
          fadeStrength={1.35}
          side={THREE.DoubleSide}
          cellColor={c.gridSide}
          sectionColor={c.gridCenter}
        />
      )}
      {/* wall = YZ plane — normal ±X */}
      {yz && (
        <Grid
          position={[-0.02, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
          infiniteGrid
          cellSize={1}
          sectionSize={5}
          cellThickness={0.38}
          sectionThickness={0.85}
          fadeDistance={wallFade}
          fadeStrength={1.35}
          side={THREE.DoubleSide}
          cellColor={c.gridSide}
          sectionColor={c.gridCenter}
        />
      )}
    </group>
  )
}
