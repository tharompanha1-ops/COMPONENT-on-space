import type { EndRef, LineObj, PlaneObj, PointObj, VectorObj, Vec3 } from '@/types'
import { cross, magnitude, sub } from './vectorOperations'
import { fmt } from './vectorValidation'
import type { PlaneDef } from './vectorGeometry'

/** Resolve an endpoint reference to absolute coordinates */
export function resolveEnd(ref: EndRef, points: PointObj[]): Vec3 {
  if (ref.kind === 'abs') return ref.pos
  const p = points.find((q) => q.id === ref.id)
  return p ? p.position : [0, 0, 0]
}

export function resolveVectorEndpoints(v: VectorObj, points: PointObj[]): { from: Vec3; to: Vec3 } {
  return { from: resolveEnd(v.from, points), to: resolveEnd(v.to, points) }
}

export function resolveLineEndpoints(l: LineObj, points: PointObj[]): { from: Vec3; to: Vec3 } {
  return { from: resolveEnd(l.from, points), to: resolveEnd(l.to, points) }
}

export function resolvePlaneAnchor(pl: PlaneObj, points: PointObj[]): { point: Vec3; normal: Vec3 } {
  return { point: resolveEnd(pl.point, points), normal: pl.normal }
}

/** Auto name for the next point: A..Z, then A2, B2, ... */
export function nextPointName(existing: string[]): string {
  const base = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  for (let round = 1; round < 100; round++) {
    for (let i = 0; i < 26; i++) {
      const candidate = round === 1 ? base[i] : `${base[i]}${round}`
      if (!existing.includes(candidate)) return candidate
    }
  }
  return `P${existing.length + 1}`
}

/** Auto name for a vector: "AB" style when endpoints are named points, else v1, v2 ... */
export function nextVectorName(
  from: EndRef,
  to: EndRef,
  points: PointObj[],
  existing: string[],
): string {
  if (from.kind === 'point' && to.kind === 'point') {
    const a = points.find((p) => p.id === from.id)?.name
    const b = points.find((p) => p.id === to.id)?.name
    if (a && b) {
      const candidate = `${a}${b}`
      if (!existing.includes(candidate)) return candidate
    }
  }
  let i = 1
  while (existing.includes(`v${i}`)) i++
  return `v${i}`
}

export function nextGenericName(prefix: string, existing: string[]): string {
  let i = 1
  while (existing.includes(`${prefix}${i}`)) i++
  return `${prefix}${i}`
}

/**
 * LaTeX equation of a line through r0 with direction d.
 * Uses the parametric cases form, which stays correct when some direction
 * components are zero.
 */
export function lineEquationLatex(r0: Vec3, d: Vec3): string {
  const axisNames = ['x', 'y', 'z']
  const rows = [0, 1, 2].map((i) => {
    const c = d[i]
    const v = r0[i]
    if (Math.abs(c) < 1e-12) return `${axisNames[i]} &= ${fmt(v)}`
    const sign = c >= 0 ? '+' : '-'
    return `${axisNames[i]} &= ${fmt(v)} ${sign} ${fmt(Math.abs(c))}t`
  })
  return `\\begin{cases} ${rows.join(' \\\\ ')} \\end{cases}`
}

/** LaTeX general equation of a plane: ax + by + cz = d (unit normal coefficients) */
export function planeEquationLatex(point: Vec3, normal: Vec3): string {
  const d = normal[0] * point[0] + normal[1] * point[1] + normal[2] * point[2]
  const axes = ['x', 'y', 'z']
  let lhs = ''
  let firstNonZero = false
  for (let i = 0; i < 3; i++) {
    const c = normal[i]
    if (Math.abs(c) < 1e-9 && firstNonZero) continue
    if (Math.abs(c) < 1e-9 && !firstNonZero) continue
    const sign = lhs === '' ? (c < 0 ? '-' : '') : c < 0 ? ' - ' : ' + '
    lhs += `${sign}${fmt(Math.abs(c))}${axes[i]}`
    if (Math.abs(c) >= 1e-9) firstNonZero = true
  }
  if (lhs === '') lhs = '0'
  return `${lhs} = ${fmt(d)}`
}

/** Direction vector from two line endpoints; returns null for degenerate zero length */
export function lineDirection(from: Vec3, to: Vec3): Vec3 | null {
  const d = sub(to, from)
  return magnitude(d) < 1e-12 ? null : d
}

/** Unit normal from 3 points; null when collinear */
export function normalFrom3Points(a: Vec3, b: Vec3, c: Vec3): Vec3 | null {
  const d1 = sub(b, a)
  const d2 = sub(c, a)
  const n = cross(d1, d2)
  const m = magnitude(n)
  if (m < 1e-12) return null
  return [n[0] / m, n[1] / m, n[2] / m]
}

/** Center of any object (used for camera focus) */
export function objectCenter(
  obj: PointObj | VectorObj | LineObj | PlaneObj,
  points: PointObj[],
): Vec3 {
  if (obj.type === 'point') return obj.position
  if (obj.type === 'vector') {
    const { from, to } = resolveVectorEndpoints(obj, points)
    return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]
  }
  if (obj.type === 'line') {
    const { from, to } = resolveLineEndpoints(obj, points)
    return [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]
  }
  const { point } = resolvePlaneAnchor(obj, points)
  return point
}

export type { PlaneDef }
