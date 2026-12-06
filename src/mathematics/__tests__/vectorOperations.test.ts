import { describe, expect, it } from 'vitest'
import {
  add,
  angleBetween,
  angleBetweenDeg,
  areParallel,
  arePerpendicular,
  cross,
  directionCosines,
  distance,
  dot,
  linePointAt,
  magnitude,
  normalize,
  projection,
  scale,
  scalarComponent,
  sub,
  vecEquals,
} from '../vectorOperations'
import type { Vec3 } from '@/types'

const close = (a: number, b: number, tol = 1e-9) => Math.abs(a - b) < tol
const closeVec = (a: Vec3, b: Vec3, tol = 1e-9) =>
  close(a[0], b[0], tol) && close(a[1], b[1], tol) && close(a[2], b[2], tol)

describe('addition / subtraction / scalar multiplication', () => {
  it('adds component-wise', () => {
    expect(add([1, 2, 3], [4, 5, 6])).toEqual([5, 7, 9])
  })
  it('adds negative and decimal coordinates', () => {
    expect(add([-1.5, 2.25, 0], [1.5, -2.25, 3.5])).toEqual([0, 0, 3.5])
  })
  it('subtracts component-wise (AB = B - A)', () => {
    expect(sub([4, 6, 8], [1, 2, 3])).toEqual([3, 4, 5])
  })
  it('scales by positive, negative and zero scalars', () => {
    expect(scale([2, -4, 6], 0.5)).toEqual([1, -2, 3])
    expect(scale([2, -4, 6], -1)).toEqual([-2, 4, -6])
    expect(closeVec(scale([2, -4, 6], 0), [0, 0, 0])).toBe(true)
  })
})

describe('magnitude', () => {
  it('computes the 3-4-5 triangle', () => {
    expect(magnitude([3, 4, 0])).toBe(5)
  })
  it('handles negative components', () => {
    expect(magnitude([-3, 4, 0])).toBe(5)
  })
  it('handles decimals', () => {
    expect(close(magnitude([1, 2, 3]), Math.sqrt(14))).toBe(true)
  })
  it('zero vector has zero magnitude', () => {
    expect(magnitude([0, 0, 0])).toBe(0)
  })
})

describe('distance', () => {
  it('computes 3D distance between points', () => {
    expect(distance([1, 2, 3], [4, 6, 8])).toBeCloseTo(Math.sqrt(9 + 16 + 25), 12)
  })
  it('same point distance is zero', () => {
    expect(distance([2, 3, 4], [2, 3, 4])).toBe(0)
  })
})

describe('dot product', () => {
  it('orthogonal vectors give zero', () => {
    expect(dot([1, 0, 0], [0, 1, 0])).toBe(0)
  })
  it('parallel vectors give |a||b|', () => {
    expect(dot([2, 0, 0], [3, 0, 0])).toBe(6)
  })
  it('is commutative', () => {
    expect(dot([1, 2, 3], [4, -5, 6])).toBe(dot([4, -5, 6], [1, 2, 3]))
  })
  it('known value', () => {
    expect(dot([1, 2, 3], [4, -5, 6])).toBe(4 - 10 + 18)
  })
})

describe('cross product', () => {
  it('i x j = k', () => {
    expect(cross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1])
  })
  it('j x k = i', () => {
    expect(cross([0, 1, 0], [0, 0, 1])).toEqual([1, 0, 0])
  })
  it('is anticommutative', () => {
    expect(closeVec(cross([1, 2, 3], [4, 5, 6]), scale(cross([4, 5, 6], [1, 2, 3]), -1))).toBe(true)
  })
  it('parallel vectors give zero', () => {
    expect(cross([2, 4, 6], [1, 2, 3])).toEqual([0, 0, 0])
  })
  it('satisfies |a x b| = |a||b| sin(theta)', () => {
    const a: Vec3 = [3, -2, 1]
    const b: Vec3 = [1, 5, 4]
    const theta = angleBetween(a, b)!
    expect(magnitude(cross(a, b))).toBeCloseTo(magnitude(a) * magnitude(b) * Math.sin(theta), 10)
  })
})

describe('normalize / unit vectors', () => {
  it('unit vector of (2,0,0) is (1,0,0)', () => {
    expect(normalize([2, 0, 0])).toEqual([1, 0, 0])
  })
  it('unit vector has magnitude 1', () => {
    const u = normalize([1, -2, 3])!
    expect(close(magnitude(u), 1)).toBe(true)
  })
  it('zero vector returns null (undefined direction)', () => {
    expect(normalize([0, 0, 0])).toBeNull()
  })
})

describe('angle between vectors', () => {
  it('perpendicular vectors: 90 degrees', () => {
    expect(angleBetweenDeg([1, 0, 0], [0, 0, 2])).toBeCloseTo(90, 10)
  })
  it('same direction: 0 degrees', () => {
    expect(angleBetweenDeg([1, 1, 0], [2, 2, 0])).toBeCloseTo(0, 4)
  })
  it('opposite direction: 180 degrees', () => {
    expect(angleBetweenDeg([1, 0, 0], [-5, 0, 0])).toBeCloseTo(180, 10)
  })
  it('45 degrees case', () => {
    expect(angleBetweenDeg([1, 0, 0], [1, 1, 0])).toBeCloseTo(45, 10)
  })
  it('returns null for zero vectors', () => {
    expect(angleBetween([0, 0, 0], [1, 2, 3])).toBeNull()
    expect(angleBetween([1, 2, 3], [0, 0, 0])).toBeNull()
  })
})

describe('projection', () => {
  it('projects (3,4,0) onto x-axis', () => {
    expect(projection([3, 4, 0], [1, 0, 0])).toEqual([3, 0, 0])
  })
  it('scalar component of (3,4,0) along (1,0,0) is 3', () => {
    expect(scalarComponent([3, 4, 0], [1, 0, 0])).toBe(3)
  })
  it('projection is parallel to b', () => {
    const a: Vec3 = [3, 4, 5]
    const b: Vec3 = [1, 1, 1]
    const p = projection(a, b)!
    expect(areParallel(p, b)).toBe(true)
  })
  it('projection of perpendicular vector is zero vector', () => {
    expect(projection([0, 5, 0], [1, 0, 0])).toEqual([0, 0, 0])
  })
  it('returns null when b is zero', () => {
    expect(projection([1, 2, 3], [0, 0, 0])).toBeNull()
    expect(scalarComponent([1, 2, 3], [0, 0, 0])).toBeNull()
  })
})

describe('perpendicular / parallel tests', () => {
  it('detects perpendicular', () => {
    expect(arePerpendicular([2, 0, 0], [0, 0, 7])).toBe(true)
    expect(arePerpendicular([1, 1, 0], [1, 2, 0])).toBe(false)
  })
  it('detects parallel (including anti-parallel)', () => {
    expect(areParallel([1, 2, 3], [2, 4, 6])).toBe(true)
    expect(areParallel([1, 2, 3], [-2, -4, -6])).toBe(true)
    expect(areParallel([1, 0, 0], [0, 1, 0])).toBe(false)
  })
  it('zero vectors are neither perpendicular nor parallel', () => {
    expect(arePerpendicular([0, 0, 0], [1, 0, 0])).toBe(false)
    expect(areParallel([0, 0, 0], [1, 0, 0])).toBe(false)
  })
})

describe('direction cosines', () => {
  it('sum of squares equals 1', () => {
    const c = directionCosines([3, -4, 12])!
    expect(c[0] ** 2 + c[1] ** 2 + c[2] ** 2).toBeCloseTo(1, 10)
  })
  it('null for zero vector', () => {
    expect(directionCosines([0, 0, 0])).toBeNull()
  })
})

describe('line points', () => {
  it('t=0 gives r0, t=1 gives r0+d', () => {
    const r0: Vec3 = [1, 2, 3]
    const d: Vec3 = [2, -1, 0.5]
    expect(linePointAt(r0, d, 0)).toEqual(r0)
    expect(linePointAt(r0, d, 1)).toEqual([3, 1, 3.5])
  })
})

describe('floating point robustness', () => {
  it('acos domain never exceeded', () => {
    // nearly identical directions could produce c slightly > 1
    const a: Vec3 = [0.1 + 0.2, 0.3, 0.4]
    const b: Vec3 = [0.30000000000000004, 0.3, 0.4]
    const ang = angleBetween(a, b)
    expect(ang).not.toBeNull()
    expect(Number.isNaN(ang as number)).toBe(false)
  })
  it('tiny vectors are treated as zero', () => {
    expect(normalize([1e-15, 0, 0])).toBeNull()
  })
  it('vecEquals tolerance', () => {
    expect(vecEquals([1, 2, 3], [1.0000000001, 2, 3])).toBe(true)
    expect(vecEquals([1, 2, 3], [1.1, 2, 3])).toBe(false)
  })
})
