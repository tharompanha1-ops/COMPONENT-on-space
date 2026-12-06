import type { LucideIcon } from 'lucide-react'
import {
  ArrowUpRight,
  Combine,
  Diff,
  Dot,
  Grid3x3,
  Move3d,
  Orbit,
  Ruler,
  Scan,
  SlidersHorizontal,
} from 'lucide-react'

export type VizModeId =
  | 'single'
  | 'addition'
  | 'subtraction'
  | 'dot'
  | 'cross'
  | 'projection'
  | 'angle'
  | 'components'
  | 'line3d'
  | 'plane3d'

export interface VizModeMeta {
  id: VizModeId
  icon: LucideIcon
  nameKey: string
  descKey: string
  inputs: Array<'a' | 'b' | 'd' | 'r0' | 'normal'>
}

export const VIZ_MODES: VizModeMeta[] = [
  { id: 'single', icon: Move3d, nameKey: 'viz.mode.single', descKey: 'viz.mode.single.d', inputs: ['a'] },
  { id: 'addition', icon: Combine, nameKey: 'viz.mode.addition', descKey: 'viz.mode.addition.d', inputs: ['a', 'b'] },
  { id: 'subtraction', icon: Diff, nameKey: 'viz.mode.subtraction', descKey: 'viz.mode.subtraction.d', inputs: ['a', 'b'] },
  { id: 'dot', icon: Dot, nameKey: 'viz.mode.dot', descKey: 'viz.mode.dot.d', inputs: ['a', 'b'] },
  { id: 'cross', icon: Orbit, nameKey: 'viz.mode.cross', descKey: 'viz.mode.cross.d', inputs: ['a', 'b'] },
  { id: 'projection', icon: Scan, nameKey: 'viz.mode.projection', descKey: 'viz.mode.projection.d', inputs: ['a', 'b'] },
  { id: 'angle', icon: Ruler, nameKey: 'viz.mode.angle', descKey: 'viz.mode.angle.d', inputs: ['a', 'b'] },
  { id: 'components', icon: Grid3x3, nameKey: 'viz.mode.components', descKey: 'viz.mode.components.d', inputs: ['a'] },
  { id: 'line3d', icon: SlidersHorizontal, nameKey: 'viz.mode.line3d', descKey: 'viz.mode.line3d.d', inputs: ['r0', 'd'] },
  { id: 'plane3d', icon: ArrowUpRight, nameKey: 'viz.mode.plane3d', descKey: 'viz.mode.plane3d.d', inputs: ['r0', 'normal'] },
]

export const VIZ_PRESETS: Record<VizModeId, Array<{ a?: [number, number, number]; b?: [number, number, number]; r0?: [number, number, number]; d?: [number, number, number]; normal?: [number, number, number]; t?: number }>> = {
  single: [{ a: [3, 2, 4] }, { a: [-2, 4, 1] }, { a: [4, -2, 2] }],
  addition: [
    { a: [3, 2, 0], b: [1, 3, 0] },
    { a: [2, 1, 3], b: [1, 3, -1] },
    { a: [4, 0, 2], b: [-2, 3, 1] },
  ],
  subtraction: [
    { a: [4, 3, 0], b: [1, 2, 0] },
    { a: [3, 2, 1], b: [1, 3, 2] },
    { a: [4, 1, 2], b: [2, 3, 0] },
  ],
  dot: [
    { a: [3, 2, 0], b: [2, 3, 0] },
    { a: [1, 0, 0], b: [0, 1, 0] },
    { a: [2, 2, 1], b: [1, -1, 0] },
  ],
  cross: [
    { a: [1, 0, 0], b: [0, 1, 0] },
    { a: [2, 1, 0], b: [0, 0, 3] },
    { a: [2, 3, 0], b: [1, 1, 2] },
  ],
  projection: [
    { a: [3, 4, 0], b: [1, 0, 0] },
    { a: [2, 3, 1], b: [1, 1, 0] },
    { a: [3, 1, 2], b: [2, 0, 1] },
  ],
  angle: [
    { a: [1, 0, 0], b: [1, 1, 0] },
    { a: [2, 2, 0], b: [0, 2, 0] },
    { a: [1, 2, 2], b: [2, 1, -1] },
  ],
  components: [{ a: [3, 2, 4] }, { a: [-2, 3, 1] }, { a: [4, -3, 2] }],
  line3d: [
    { r0: [1, 1, 1], d: [1, 2, 1], t: 1 },
    { r0: [0, 0, 2], d: [2, 1, -1], t: 0.5 },
    { r0: [-2, 0, 0], d: [1, 1, 2], t: 2 },
  ],
  plane3d: [
    { r0: [1, 1, 1], normal: [1, 1, 1] },
    { r0: [0, 2, 0], normal: [0, 1, 0] },
    { r0: [2, 0, 1], normal: [1, 0, -1] },
  ],
}
