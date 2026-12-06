import type { Vec3 } from '@/types'

/** Epsilon used to detect zero vectors / degenerate cases */
export const EPS = 1e-12

export function add(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
}

export function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

export function scale(a: Vec3, k: number): Vec3 {
  return [a[0] * k, a[1] * k, a[2] * k]
}

export function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

export function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

export function squaredLength(a: Vec3): number {
  return a[0] * a[0] + a[1] * a[1] + a[2] * a[2]
}

/** |a| — magnitude of a vector */
export function magnitude(a: Vec3): number {
  return Math.sqrt(squaredLength(a))
}

/** Distance between two points */
export function distance(a: Vec3, b: Vec3): number {
  return magnitude(sub(b, a))
}

/**
 * Unit vector â = a / |a|.
 * Returns null for the zero vector (undefined direction).
 */
export function normalize(a: Vec3): Vec3 | null {
  const m = magnitude(a)
  if (m < EPS) return null
  return [a[0] / m, a[1] / m, a[2] / m]
}

/**
 * Angle between two vectors in radians (0..π).
 * Returns null if either vector is zero.
 */
export function angleBetween(a: Vec3, b: Vec3): number | null {
  const m1 = magnitude(a)
  const m2 = magnitude(b)
  if (m1 < EPS || m2 < EPS) return null
  const c = dot(a, b) / (m1 * m2)
  // clamp to fix floating point drift outside [-1, 1]
  return Math.acos(Math.min(1, Math.max(-1, c)))
}

/** Angle in degrees (0..180) or null for zero vectors */
export function angleBetweenDeg(a: Vec3, b: Vec3): number | null {
  const r = angleBetween(a, b)
  return r === null ? null : (r * 180) / Math.PI
}

/**
 * Vector projection of a onto b: proj_b(a) = ((a·b)/|b|²) b
 * Returns null if b is the zero vector.
 */
export function projection(a: Vec3, b: Vec3): Vec3 | null {
  const m2 = squaredLength(b)
  if (m2 < EPS) return null
  const k = dot(a, b) / m2
  return scale(b, k)
}

/**
 * Scalar component of a along b: (a·b)/|b|
 * Returns null if b is the zero vector.
 */
export function scalarComponent(a: Vec3, b: Vec3): number | null {
  const m = magnitude(b)
  if (m < EPS) return null
  return dot(a, b) / m
}

/** True when both vectors are non-zero and a·b ≈ 0 */
export function arePerpendicular(a: Vec3, b: Vec3): boolean {
  return magnitude(a) > EPS && magnitude(b) > EPS && Math.abs(dot(a, b)) < 1e-7
}

/** True when both vectors are non-zero and |a×b| ≈ 0 (parallel or anti-parallel) */
export function areParallel(a: Vec3, b: Vec3): boolean {
  return magnitude(a) > EPS && magnitude(b) > EPS && magnitude(cross(a, b)) < 1e-7
}

/** Direction cosines (cos α, cos β, cos γ) or null for zero vector */
export function directionCosines(a: Vec3): Vec3 | null {
  const m = magnitude(a)
  if (m < EPS) return null
  return [a[0] / m, a[1] / m, a[2] / m]
}

/** Linear combination r0 + t·d — point on a parametric line */
export function linePointAt(r0: Vec3, d: Vec3, t: number): Vec3 {
  return add(r0, scale(d, t))
}

/** Are two vectors equal within a tolerance? */
export function vecEquals(a: Vec3, b: Vec3, tol = 1e-9): boolean {
  return (
    Math.abs(a[0] - b[0]) <= tol && Math.abs(a[1] - b[1]) <= tol && Math.abs(a[2] - b[2]) <= tol
  )
}
