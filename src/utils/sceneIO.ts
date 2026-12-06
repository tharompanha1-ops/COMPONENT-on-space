import type { SceneSnapshot, Vec3 } from '@/types'
import { isFiniteVec } from '@/mathematics/vectorValidation'

export interface ExportedScene {
  app: 'vector3d-lab'
  version: 1
  name: string
  createdAt: string
  objects: SceneSnapshot
}

export function makeExport(name: string, snapshot: SceneSnapshot): ExportedScene {
  return {
    app: 'vector3d-lab',
    version: 1,
    name,
    createdAt: new Date().toISOString(),
    objects: snapshot,
  }
}

const MAX_POINTS = 80
const MAX_VECTORS = 60
const MAX_LINES = 12
const MAX_PLANES = 10
const COORD_LIMIT = 1000

interface BasicObj {
  id?: unknown
  name?: unknown
  color?: unknown
  visible?: unknown
}

function sanitizeId(o: BasicObj, fallback: string): string {
  return typeof o.id === 'string' && o.id.length > 0 && o.id.length <= 64 ? o.id : fallback
}
function sanitizeName(o: BasicObj, fallback: string): string {
  return typeof o.name === 'string' && o.name.trim().length > 0
    ? o.name.trim().slice(0, 24)
    : fallback
}
function sanitizeColor(o: BasicObj, fallback: string): string {
  return typeof o.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(o.color) ? o.color : fallback
}
function sanitizeVisible(o: BasicObj): boolean {
  return o.visible !== false
}
function sanitizeVec(v: unknown, fallback: Vec3): Vec3 {
  return isFiniteVec(v) ? v.map((x) => Math.max(-COORD_LIMIT, Math.min(COORD_LIMIT, x))) as Vec3 : fallback
}

function sanitizeEndRef(r: unknown): { kind: 'abs'; pos: Vec3 } | { kind: 'point'; id: string } | null {
  if (!r || typeof r !== 'object') return null
  const ref = r as { kind?: unknown; id?: unknown; pos?: unknown }
  if (ref.kind === 'point' && typeof ref.id === 'string') return { kind: 'point', id: ref.id }
  if (ref.kind === 'abs' && isFiniteVec(ref.pos)) {
    return { kind: 'abs', pos: ref.pos.map((x) => Math.max(-COORD_LIMIT, Math.min(COORD_LIMIT, x))) as Vec3 }
  }
  return null
}

export interface ImportResult {
  ok: boolean
  scene?: ExportedScene
  error?: string
}

/** Validate and sanitize an imported scene (unknown JSON) */
export function validateImported(raw: unknown): ImportResult {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'not-object' }
  const data = raw as Record<string, unknown>
  if (data.app !== 'vector3d-lab') return { ok: false, error: 'app' }
  if (typeof data.version !== 'number' || data.version < 1 || data.version > 1) {
    return { ok: false, error: 'version' }
  }
  const objects = (data.objects ?? {}) as Record<string, unknown>
  const pointsIn = Array.isArray(objects.points) ? objects.points : []
  const vectorsIn = Array.isArray(objects.vectors) ? objects.vectors : []
  const linesIn = Array.isArray(objects.lines) ? objects.lines : []
  const planesIn = Array.isArray(objects.planes) ? objects.planes : []

  if (pointsIn.length > MAX_POINTS || vectorsIn.length > MAX_VECTORS || linesIn.length > MAX_LINES || planesIn.length > MAX_PLANES) {
    return { ok: false, error: 'too-many' }
  }

  let counter = 0
  const points = pointsIn.slice(0, MAX_POINTS).map((p) => {
    const o = (p ?? {}) as Record<string, unknown>
    return {
      id: sanitizeId(o, `imp-p${counter++}`),
      type: 'point' as const,
      name: sanitizeName(o, 'P'),
      color: sanitizeColor(o, '#22d3ee'),
      visible: sanitizeVisible(o),
      position: sanitizeVec(o.position, [0, 0, 0]),
    }
  })

  const vectors = vectorsIn.slice(0, MAX_VECTORS).map((p) => {
    const o = (p ?? {}) as Record<string, unknown>
    const from = sanitizeEndRef(o.from) ?? { kind: 'abs' as const, pos: [0, 0, 0] as Vec3 }
    const to = sanitizeEndRef(o.to) ?? { kind: 'abs' as const, pos: [1, 0, 0] as Vec3 }
    return {
      id: sanitizeId(o, `imp-v${counter++}`),
      type: 'vector' as const,
      name: sanitizeName(o, 'v'),
      color: sanitizeColor(o, '#3b82f6'),
      visible: sanitizeVisible(o),
      from,
      to,
    }
  })

  const lines = linesIn.slice(0, MAX_LINES).map((p) => {
    const o = (p ?? {}) as Record<string, unknown>
    const from = sanitizeEndRef(o.from) ?? { kind: 'abs' as const, pos: [0, 0, 0] as Vec3 }
    const to = sanitizeEndRef(o.to) ?? { kind: 'abs' as const, pos: [1, 0, 0] as Vec3 }
    return {
      id: sanitizeId(o, `imp-l${counter++}`),
      type: 'line' as const,
      name: sanitizeName(o, 'ℓ'),
      color: sanitizeColor(o, '#a78bfa'),
      visible: sanitizeVisible(o),
      from,
      to,
      dashed: o.dashed === true,
    }
  })

  const planes = planesIn.slice(0, MAX_PLANES).map((p) => {
    const o = (p ?? {}) as Record<string, unknown>
    const point = sanitizeEndRef(o.point) ?? { kind: 'abs' as const, pos: [0, 0, 0] as Vec3 }
    const nRaw = isFiniteVec(o.normal) ? (o.normal as Vec3) : ([0, 0, 1] as Vec3)
    const len = Math.hypot(nRaw[0], nRaw[1], nRaw[2]) || 1
    const normal: Vec3 = [nRaw[0] / len, nRaw[1] / len, nRaw[2] / len]
    return {
      id: sanitizeId(o, `imp-pl${counter++}`),
      type: 'plane' as const,
      name: sanitizeName(o, 'Π'),
      color: sanitizeColor(o, '#34d399'),
      visible: sanitizeVisible(o),
      point,
      normal,
    }
  })

  const name =
    typeof data.name === 'string' && data.name.trim().length > 0
      ? data.name.trim().slice(0, 40)
      : 'Imported'

  return {
    ok: true,
    scene: {
      app: 'vector3d-lab',
      version: 1,
      name,
      createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
      objects: { points, vectors, lines, planes },
    },
  }
}

/** Trigger a JSON download in the browser */
export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

export function countObjects(s: SceneSnapshot): number {
  return s.points.length + s.vectors.length + s.lines.length + s.planes.length
}
