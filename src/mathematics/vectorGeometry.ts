import type { Vec3 } from '@/types'
import { EPS, add, cross, dot, magnitude, scale, sub } from './vectorOperations'

export interface PlaneDef {
  point: Vec3 // a point on the plane
  normal: Vec3 // unit normal
}

export interface PlaneEquation {
  a: number
  b: number
  c: number
  d: number
}

/** Build a plane through 3 non-collinear points. Returns null if collinear / equal. */
export function planeFromPoints(p1: Vec3, p2: Vec3, p3: Vec3): PlaneDef | null {
  const d1 = sub(p2, p1)
  const d2 = sub(p3, p1)
  const n = cross(d1, d2)
  if (magnitude(n) < EPS) return null
  const u = normalizeVec(n)
  return u ? { point: p1, normal: u } : null
}

function normalizeVec(v: Vec3): Vec3 | null {
  const m = magnitude(v)
  if (m < EPS) return null
  return [v[0] / m, v[1] / m, v[2] / m]
}

/** Plane from point + (possibly non-unit) normal; returns null for zero normal */
export function planeFromPointNormal(point: Vec3, normal: Vec3): PlaneDef | null {
  const u = normalizeVec(normal)
  return u ? { point, normal: u } : null
}

/** Coefficients of n·r = d with unit normal: a x + b y + c z = d */
export function planeEquation(plane: PlaneDef): PlaneEquation {
  const d = dot(plane.normal, plane.point)
  return { a: plane.normal[0], b: plane.normal[1], c: plane.normal[2], d }
}

/** Verify a point lies on the plane within tolerance */
export function pointOnPlane(p: Vec3, plane: PlaneDef, tol = 1e-7): boolean {
  return Math.abs(dot(sub(p, plane.point), plane.normal)) < tol
}

/** Orthogonal projection of a point onto a plane */
export function projectPointOnPlane(p: Vec3, plane: PlaneDef): Vec3 {
  const diff = sub(p, plane.point)
  const k = dot(diff, plane.normal)
  return sub(p, scale(plane.normal, k))
}

/** Signed distance from point to plane (positive in normal direction) */
export function pointPlaneDistance(p: Vec3, plane: PlaneDef): number {
  return dot(sub(p, plane.point), plane.normal)
}

/** Angle (radians) between two plane normals (0..π) */
export function angleBetweenPlanes(p1: PlaneDef, p2: PlaneDef): number {
  const c = dot(p1.normal, p2.normal)
  return Math.acos(Math.min(1, Math.max(-1, c)))
}

/** Point on a parametric line r(t) = r0 + t·d */
export function pointOnLine(r0: Vec3, d: Vec3, t: number): Vec3 {
  return add(r0, scale(d, t))
}

/**
 * Intersection of a line (r0 + t·d) with a plane. Returns {point, t} or null.
 * Null when the line is parallel to the plane (including when d is zero).
 */
export function linePlaneIntersection(
  r0: Vec3,
  d: Vec3,
  plane: PlaneDef,
): { point: Vec3; t: number } | null {
  const denom = dot(d, plane.normal)
  if (Math.abs(denom) < EPS) return null
  const t = dot(sub(plane.point, r0), plane.normal) / denom
  return { point: add(r0, scale(d, t)), t }
}

/** Foot of the perpendicular from point p to line (r0 + t·d). Returns null for zero d. */
export function projectPointOnLine(p: Vec3, r0: Vec3, d: Vec3): Vec3 | null {
  const m2 = dot(d, d)
  if (m2 < EPS) return null
  const t = dot(sub(p, r0), d) / m2
  return pointOnLine(r0, d, t)
}

/** Midpoint of two points */
export function midpoint(a: Vec3, b: Vec3): Vec3 {
  return scale(add(a, b), 0.5)
}
