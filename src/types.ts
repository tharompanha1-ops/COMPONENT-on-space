/** Core shared types for VECTOR 3D LAB */

export type Vec3 = [number, number, number]

export type Theme = 'dark' | 'light'
export type Difficulty = 'easy' | 'medium' | 'hard'

/** Construction plane used for tapping / dragging in the 3D workspace */
export type PlaneId = 'xy' | 'xz' | 'yz'

export type Tool = 'select' | 'point' | 'vector' | 'line' | 'plane' | 'move' | 'erase'

/** Endpoint reference: either an existing point id or absolute coordinates. */
export type EndRef = { kind: 'point'; id: string } | { kind: 'abs'; pos: Vec3 }

export interface PointObj {
  id: string
  type: 'point'
  name: string
  color: string
  visible: boolean
  position: Vec3
}

export interface VectorObj {
  id: string
  type: 'vector'
  name: string
  color: string
  visible: boolean
  from: EndRef
  to: EndRef
}

export interface LineObj {
  id: string
  type: 'line'
  name: string
  color: string
  visible: boolean
  from: EndRef
  to: EndRef
  dashed: boolean
}

export interface PlaneObj {
  id: string
  type: 'plane'
  name: string
  color: string
  visible: boolean
  point: EndRef
  normal: Vec3 // unit vector
}

export type SceneObject = PointObj | VectorObj | LineObj | PlaneObj

export interface SceneSnapshot {
  points: PointObj[]
  vectors: VectorObj[]
  lines: LineObj[]
  planes: PlaneObj[]
}

/** Transient two-tap / three-tap pending state while drawing */
export type PendingState =
  | { kind: 'two'; tool: 'vector' | 'line'; from: EndRef }
  | { kind: 'plane'; picks: EndRef[] }

export type CameraPreset = 'iso' | 'front' | 'top' | 'side' | 'reset'

export interface FocusRequest {
  id: string
  n: number
}
