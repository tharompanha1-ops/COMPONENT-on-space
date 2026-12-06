import type { Vec3 } from '@/types'

/**
 * Mutable bridge between DOM pointer events and the R3F scene graph.
 * Keeps high-frequency pointer data OUT of React state for performance.
 */
export interface Bridge {
  camera: import('three').Camera | null
  raycaster: import('three').Raycaster | null
  dom: HTMLCanvasElement | null
  objectsRoot: import('three').Group | null
  controls: { enabled: boolean; update: () => void; target: import('three').Vector3 } | null
  width: number
  height: number
  /** latest construction-plane intersection (snapped) */
  hoverPoint: Vec3 | null
  /** pending drawing: resolved start point (for the ghost preview) */
  ghostFrom: Vec3 | null
  /** drag state */
  dragId: string | null
  dragTarget: Vec3 | null
  /** tap detection */
  tap: { x: number; y: number; t: number; moved: boolean } | null
}

export const bridge: Bridge = {
  camera: null,
  raycaster: null,
  dom: null,
  objectsRoot: null,
  controls: null,
  width: 1,
  height: 1,
  hoverPoint: null,
  ghostFrom: null,
  dragId: null,
  dragTarget: null,
  tap: null,
}

export function resetBridgePointer(): void {
  bridge.hoverPoint = null
  bridge.ghostFrom = null
  bridge.dragId = null
  bridge.dragTarget = null
  bridge.tap = null
}
