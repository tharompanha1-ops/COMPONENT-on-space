import { create } from 'zustand'
import type {
  CameraPreset,
  EndRef,
  FocusRequest,
  LineObj,
  PendingState,
  PlaneId,
  PlaneObj,
  PointObj,
  SceneSnapshot,
  Tool,
  VectorObj,
  Vec3,
} from '@/types'
import { magnitude, cross, sub } from '@/mathematics/vectorOperations'
import { nextGenericName, nextPointName, nextVectorName, resolveEnd } from '@/mathematics/sceneMath'

export const OBJECT_LIMITS = { points: 80, vectors: 60, lines: 12, planes: 10 }
export const PALETTE = ['#38bdf8', '#22d3ee', '#818cf8', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#f472b6']

let idCounter = 1
function uid(): string {
  return `o${Date.now().toString(36)}${(idCounter++).toString(36)}`
}

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T
}

interface HistoryEntry {
  label?: string
}

interface SceneState {
  points: PointObj[]
  vectors: VectorObj[]
  lines: LineObj[]
  planes: PlaneObj[]
  past: SceneSnapshot[]
  future: SceneSnapshot[]
  selectedId: string | null
  tool: Tool
  snap: boolean
  snapStep: number
  gridExtent: number
  plane: PlaneId
  /** point id currently being dragged (its label auto-shows) */
  draggingPointId: string | null
  showLabels: boolean
  /** render the unit vectors î ĵ k̂ at the origin */
  showUnitVectors: boolean
  setShowUnitVectors: (v: boolean) => void
  gridXZ: boolean
  gridXY: boolean
  gridYZ: boolean
  pending: PendingState | null
  camReq: { preset: CameraPreset; n: number } | null
  focusReq: FocusRequest | null

  // view / tools
  setTool: (t: Tool) => void
  select: (id: string | null) => void
  setSnap: (v: boolean) => void
  setSnapStep: (n: number) => void
  setGridExtent: (n: number) => void
  setPlane: (p: PlaneId) => void
  toggleLabels: () => void
  toggleGridPlane: (p: PlaneId) => void
  requestCamPreset: (p: CameraPreset) => void
  requestFocus: (id: string) => void

  // pending
  setPending: (p: PendingState | null) => void

  // object ops
  addPointAt: (pos: Vec3, color?: string) => string
  addPoint: (pos: Vec3, name?: string, color?: string) => string
  addVector: (from: EndRef, to: EndRef, opts?: { color?: string; name?: string }) => string
  addLine: (from: EndRef, to: EndRef, opts?: { color?: string; dashed?: boolean }) => string
  addPlaneFromPoints: (a: EndRef, b: EndRef, c: EndRef) => string | null
  addPlane: (point: EndRef, normal: Vec3) => string
  movePoint: (id: string, pos: Vec3) => void
  beginDrag: (id: string) => void
  endDrag: () => void
  updatePoint: (id: string, patch: Partial<PointObj>) => void
  updateVector: (id: string, patch: Partial<VectorObj>) => void
  updateLine: (id: string, patch: Partial<LineObj>) => void
  updatePlane: (id: string, patch: Partial<PlaneObj>) => void
  removeObject: (id: string) => void
  clearScene: () => void

  // pending-aware creation (two-tap tools)
  commitPair: (tool: 'vector' | 'line', from: EndRef, to: EndRef) => void
  commitPlaneFromPicks: (picks: EndRef[]) => string | null

  // history
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean

  // scene io
  getSnapshot: () => SceneSnapshot
  loadSnapshot: (snap: SceneSnapshot) => void
}

type SceneData = Pick<SceneState, 'points' | 'vectors' | 'lines' | 'planes'>

function snapshotOf(s: SceneData): SceneSnapshot {
  return {
    points: clone(s.points),
    vectors: clone(s.vectors),
    lines: clone(s.lines),
    planes: clone(s.planes),
  }
}

let preDragSnapshot: SceneSnapshot | null = null

const initial = {
  points: [] as PointObj[],
  vectors: [] as VectorObj[],
  lines: [] as LineObj[],
  planes: [] as PlaneObj[],
}

export const useScene = create<SceneState>((set, get) => {
  /** Commit a partial change with an automatic undo entry */
  const commit = (partial: Partial<SceneState>) => {
    const s = get()
    const snap = snapshotOf(s)
    set({ ...partial, past: [...s.past.slice(-59), snap], future: [] })
  }

  const replaceData = (data: Partial<SceneData>) => set(data)

  const findType = (id: string): 'point' | 'vector' | 'line' | 'plane' | null => {
    const s = get()
    if (s.points.some((p) => p.id === id)) return 'point'
    if (s.vectors.some((p) => p.id === id)) return 'vector'
    if (s.lines.some((p) => p.id === id)) return 'line'
    if (s.planes.some((p) => p.id === id)) return 'plane'
    return null
  }

  return {
    points: initial.points,
    vectors: initial.vectors,
    lines: initial.lines,
    planes: initial.planes,
    selectedId: null,
    draggingPointId: null,
    tool: 'select',
    snap: true,
    snapStep: 1,
    gridExtent: 20,
    plane: 'xy',
    showLabels: false,
    showUnitVectors: true,
    gridXZ: true,
    gridXY: true,
    gridYZ: true,
    pending: null,
    camReq: null,
    focusReq: null,
    past: [] as SceneSnapshot[],
    future: [] as SceneSnapshot[],

    setTool: (t) => set({ tool: t, pending: null }),
    select: (id) => set({ selectedId: id }),
    setSnap: (v) => set({ snap: v }),
    setSnapStep: (n) => set({ snapStep: n }),
    setGridExtent: (n) => set({ gridExtent: n }),
    setPlane: (p) => set({ plane: p }),
    toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
    setShowUnitVectors: (v) => set({ showUnitVectors: v }),
    toggleGridPlane: (p) =>
      set((s) => ({
        gridXZ: p === 'xz' ? !s.gridXZ : s.gridXZ,
        gridXY: p === 'xy' ? !s.gridXY : s.gridXY,
        gridYZ: p === 'yz' ? !s.gridYZ : s.gridYZ,
      })),
    requestCamPreset: (p) => set((s) => ({ camReq: { preset: p, n: (s.camReq?.n ?? 0) + 1 } })),
    requestFocus: (id) => set((s) => ({ focusReq: { id, n: (s.focusReq?.n ?? 0) + 1 } })),

    setPending: (p) => set({ pending: p }),

    addPoint: (pos, name, color) => {
      const s = get()
      if (s.points.length >= OBJECT_LIMITS.points) {
        throw new Error(`limit:${OBJECT_LIMITS.points}`)
      }
      const point: PointObj = {
        id: uid(),
        type: 'point',
        name: name ?? nextPointName(s.points.map((p) => p.name)),
        color: color ?? PALETTE[(s.points.length + 1) % PALETTE.length],
        visible: true,
        position: [pos[0], pos[1], pos[2]],
      }
      replaceData({ points: [...s.points, point] })
      return point.id
    },

    addPointAt: (pos, color) => {
      const id = get().addPoint(pos, undefined, color)
      commit({})
      return id
    },

    addVector: (from, to, opts) => {
      const s = get()
      if (s.vectors.length >= OBJECT_LIMITS.vectors) {
        throw new Error(`limit:${OBJECT_LIMITS.vectors}`)
      }
      const vector: VectorObj = {
        id: uid(),
        type: 'vector',
        name:
          opts?.name ??
          nextVectorName(from, to, s.points, s.vectors.map((v) => v.name)),
        color: opts?.color ?? PALETTE[s.vectors.length % PALETTE.length],
        visible: true,
        from: clone(from),
        to: clone(to),
      }
      replaceData({ vectors: [...s.vectors, vector] })
      return vector.id
    },

    addLine: (from, to, opts) => {
      const s = get()
      if (s.lines.length >= OBJECT_LIMITS.lines) {
        throw new Error(`limit:${OBJECT_LIMITS.lines}`)
      }
      const line: LineObj = {
        id: uid(),
        type: 'line',
        name: nextGenericName('ℓ', s.lines.map((l) => l.name)),
        color: opts?.color ?? PALETTE[(s.lines.length + 3) % PALETTE.length],
        visible: true,
        from: clone(from),
        to: clone(to),
        dashed: opts?.dashed ?? false,
      }
      replaceData({ lines: [...s.lines, line] })
      return line.id
    },

    addPlaneFromPoints: (a, b, c) => {
      const s = get()
      const pa = resolveEnd(a, s.points)
      const pb = resolveEnd(b, s.points)
      const pc = resolveEnd(c, s.points)
      const n = cross(sub(pb, pa), sub(pc, pa))
      if (magnitude(n) < 1e-9) return null
      const m = magnitude(n)
      const normal: Vec3 = [n[0] / m, n[1] / m, n[2] / m]
      const id = get().addPlane(a, normal)
      return id
    },

    addPlane: (point, normal) => {
      const s = get()
      if (s.planes.length >= OBJECT_LIMITS.planes) {
        throw new Error(`limit:${OBJECT_LIMITS.planes}`)
      }
      const plane: PlaneObj = {
        id: uid(),
        type: 'plane',
        name: nextGenericName('Π', s.planes.map((p) => p.name)),
        color: PALETTE[(s.planes.length + 4) % PALETTE.length],
        visible: true,
        point: clone(point),
        normal: [normal[0], normal[1], normal[2]],
      }
      replaceData({ planes: [...s.planes, plane] })
      return plane.id
    },

    movePoint: (id, pos) =>
      set((s) => ({
        points: s.points.map((p) => (p.id === id ? { ...p, position: [pos[0], pos[1], pos[2]] } : p)),
      })),

    beginDrag: (id) => {
      preDragSnapshot = snapshotOf(get())
      set({ draggingPointId: id })
    },

    endDrag: () => {
      if (!preDragSnapshot) return
      const s = get()
      const now = snapshotOf(s)
      if (JSON.stringify(now) !== JSON.stringify(preDragSnapshot)) {
        set({ past: [...s.past.slice(-59), preDragSnapshot], future: [] })
      }
      preDragSnapshot = null
      set({ draggingPointId: null })
    },

    updatePoint: (id, patch) =>
      set((s) => ({
        points: s.points.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),

    updateVector: (id, patch) =>
      set((s) => ({
        vectors: s.vectors.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),

    updateLine: (id, patch) =>
      set((s) => ({
        lines: s.lines.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),

    updatePlane: (id, patch) =>
      set((s) => ({
        planes: s.planes.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),

    removeObject: (id) => {
      const type = findType(id)
      if (!type) return
      const s = get()
      const snap = snapshotOf(s)
      // Resolve any references to this point into absolute coordinates,
      // so dependent vectors / lines / planes keep their geometry.
      const resolveRef = (ref: EndRef): EndRef =>
        ref.kind === 'point' && ref.id === id ? { kind: 'abs', pos: resolveEnd(ref, s.points) } : ref

      const vectors = s.vectors.map((v) =>
        v.from.kind === 'point' && v.from.id === id
          ? { ...v, from: resolveRef(v.from) }
          : v.to.kind === 'point' && v.to.id === id
            ? { ...v, to: resolveRef(v.to) }
            : v,
      )
      const lines = s.lines.map((l) =>
        l.from.kind === 'point' && l.from.id === id || l.to.kind === 'point' && l.to.id === id
          ? { ...l, from: resolveRef(l.from), to: resolveRef(l.to) }
          : l,
      )
      const planes = s.planes.map((pl) =>
        pl.point.kind === 'point' && pl.point.id === id ? { ...pl, point: resolveRef(pl.point) } : pl,
      )

      set({
        points: s.points.filter((p) => p.id !== id),
        vectors: vectors.filter((v) => v.id !== id),
        lines: lines.filter((l) => l.id !== id),
        planes: planes.filter((p) => p.id !== id),
        selectedId: s.selectedId === id ? null : s.selectedId,
        pending: s.pending?.kind === 'two' && s.pending.from.kind === 'point' && s.pending.from.id === id ? null : s.pending,
        past: [...s.past.slice(-59), snap],
        future: [],
      })
    },

    clearScene: () => {
      const s = get()
      const snap = snapshotOf(s)
      set({ ...initial, selectedId: null, pending: null, past: [...s.past.slice(-59), snap], future: [] })
    },

    commitPair: (tool, from, to) => {
      const s = get()
      const snap = snapshotOf(s)
      // materialize absolute endpoints as real points so they are draggable
      let points = s.points
      const materialize = (ref: EndRef): EndRef => {
        if (ref.kind === 'point') return ref
        if (points.length >= OBJECT_LIMITS.points) throw new Error(`limit:${OBJECT_LIMITS.points}`)
        const point: PointObj = {
          id: uid(),
          type: 'point',
          name: nextPointName(points.map((p) => p.name)),
          color: PALETTE[(points.length + 1) % PALETTE.length],
          visible: true,
          position: [...ref.pos] as Vec3,
        }
        points = [...points, point]
        return { kind: 'point', id: point.id }
      }
      const fromRef = materialize(from)
      const toRef = materialize(to)
      if (fromRef.kind === 'point' && toRef.kind === 'point' && fromRef.id === toRef.id) {
        set({ points, pending: null })
        throw new Error('samePoint')
      }
      let newId = ''
      if (tool === 'vector') {
        newId = get().addVector(fromRef, toRef)
      } else {
        newId = get().addLine(fromRef, toRef)
      }
      const cur = get()
      set({
        points,
        vectors: cur.vectors,
        lines: cur.lines,
        planes: cur.planes,
        selectedId: newId,
        pending: null,
        past: [...s.past.slice(-59), snap],
        future: [],
      })
    },

    commitPlaneFromPicks: (picks) => {
      const s = get()
      const snap = snapshotOf(s)
      let points = s.points
      const materialize = (ref: EndRef): EndRef => {
        if (ref.kind === 'point') return ref
        if (points.length >= OBJECT_LIMITS.points) throw new Error(`limit:${OBJECT_LIMITS.points}`)
        const point: PointObj = {
          id: uid(),
          type: 'point',
          name: nextPointName(points.map((p) => p.name)),
          color: PALETTE[(points.length + 1) % PALETTE.length],
          visible: true,
          position: [...ref.pos] as Vec3,
        }
        points = [...points, point]
        return { kind: 'point', id: point.id }
      }
      const refs = picks.map(materialize)
      const pa = resolveEnd(refs[0], points)
      const pb = resolveEnd(refs[1], points)
      const pc = resolveEnd(refs[2], points)
      const n = cross(sub(pb, pa), sub(pc, pa))
      if (magnitude(n) < 1e-9) {
        set({ points, pending: null })
        throw new Error('collinear')
      }
      const m = magnitude(n)
      const planeId = get().addPlane(refs[0], [n[0] / m, n[1] / m, n[2] / m])
      const cur = get()
      set({
        points,
        vectors: cur.vectors,
        lines: cur.lines,
        planes: cur.planes,
        selectedId: planeId,
        pending: null,
        past: [...s.past.slice(-59), snap],
        future: [],
      })
      return planeId
    },

    undo: () => {
      const s = get()
      if (s.past.length === 0) return
      const prev = s.past[s.past.length - 1]
      const now = snapshotOf(s)
      set({
        ...prev,
        past: s.past.slice(0, -1),
        future: [now, ...s.future.slice(0, 59)],
        selectedId: null,
        pending: null,
      })
    },

    redo: () => {
      const s = get()
      if (s.future.length === 0) return
      const next = s.future[0]
      const now = snapshotOf(s)
      set({
        ...next,
        past: [...s.past.slice(-59), now],
        future: s.future.slice(1),
        selectedId: null,
        pending: null,
      })
    },

    canUndo: () => get().past.length > 0,
    canRedo: () => get().future.length > 0,

    getSnapshot: () => snapshotOf(get()),

    loadSnapshot: (snap) => {
      const s = get()
      const now = snapshotOf(s)
      set({
        points: clone(snap.points),
        vectors: clone(snap.vectors),
        lines: clone(snap.lines),
        planes: clone(snap.planes),
        selectedId: null,
        pending: null,
        past: [...s.past.slice(-59), now],
        future: [],
      })
    },
  }
})

/** commit() is internal; expose addPointAt-like history helper for batch creation */
export function addPointWithHistory(pos: Vec3, name?: string, color?: string): string {
  const store = useScene
  const s = store.getState()
  const snap: SceneSnapshot = {
    points: clone(s.points),
    vectors: clone(s.vectors),
    lines: clone(s.lines),
    planes: clone(s.planes),
  }
  const id = s.addPoint(pos, name, color)
  store.setState({ past: [...store.getState().past.slice(-59), snap], future: [] })
  return id
}

export function addVectorWithHistory(from: EndRef, to: EndRef, opts?: { color?: string; name?: string }): string {
  const store = useScene
  const s = store.getState()
  const snap: SceneSnapshot = {
    points: clone(s.points),
    vectors: clone(s.vectors),
    lines: clone(s.lines),
    planes: clone(s.planes),
  }
  const id = s.addVector(from, to, opts)
  store.setState({ past: [...store.getState().past.slice(-59), snap], future: [] })
  return id
}

export function addLineWithHistory(from: EndRef, to: EndRef, opts?: { color?: string; dashed?: boolean }): string {
  const store = useScene
  const s = store.getState()
  const snap: SceneSnapshot = {
    points: clone(s.points),
    vectors: clone(s.vectors),
    lines: clone(s.lines),
    planes: clone(s.planes),
  }
  const id = s.addLine(from, to, opts)
  store.setState({ past: [...store.getState().past.slice(-59), snap], future: [] })
  return id
}

export function addPlaneWithHistory(point: EndRef, normal: Vec3): string {
  const store = useScene
  const s = store.getState()
  const snap: SceneSnapshot = {
    points: clone(s.points),
    vectors: clone(s.vectors),
    lines: clone(s.lines),
    planes: clone(s.planes),
  }
  const id = s.addPlane(point, normal)
  store.setState({ past: [...store.getState().past.slice(-59), snap], future: [] })
  return id
}

export type { HistoryEntry }
