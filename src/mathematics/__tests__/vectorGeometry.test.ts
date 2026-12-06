import { describe, expect, it } from 'vitest'
import type { Vec3 } from '@/types'
import {
  angleBetweenPlanes,
  linePlaneIntersection,
  planeEquation,
  planeFromPointNormal,
  planeFromPoints,
  pointOnPlane,
  pointPlaneDistance,
  projectPointOnLine,
  projectPointOnPlane,
} from '../vectorGeometry'
import { magnitude, sub } from '../vectorOperations'

describe('planeFromPoints', () => {
  it('builds the xy-plane from 3 points', () => {
    const p = planeFromPoints([0, 0, 0], [1, 0, 0], [0, 1, 0])!
    expect(sub(p.normal, [0, 0, 1]).every((x) => Math.abs(x) < 1e-9) || sub(p.normal, [0, 0, -1]).every((x) => Math.abs(x) < 1e-9)).toBe(true)
  })
  it('normal is a unit vector', () => {
    const p = planeFromPoints([1, 2, 3], [4, 5, 1], [2, 0, 6])!
    expect(magnitude(p.normal)).toBeCloseTo(1, 10)
  })
  it('contains its defining points', () => {
    const pts: [Vec3, Vec3, Vec3] = [
      [1, 2, 3],
      [4, 5, 1],
      [2, 0, 6],
    ]
    const p = planeFromPoints(...pts)!
    for (const q of pts) expect(pointOnPlane(q, p)).toBe(true)
  })
  it('returns null for collinear points', () => {
    expect(planeFromPoints([0, 0, 0], [1, 1, 1], [2, 2, 2])).toBeNull()
  })
  it('returns null for repeated points', () => {
    expect(planeFromPoints([1, 2, 3], [1, 2, 3], [1, 2, 3])).toBeNull()
  })
})

describe('planeFromPointNormal', () => {
  it('normalizes the normal', () => {
    const p = planeFromPointNormal([1, 1, 1], [0, 0, 5])!
    expect(magnitude(p.normal)).toBeCloseTo(1, 10)
  })
  it('null for zero normal', () => {
    expect(planeFromPointNormal([1, 1, 1], [0, 0, 0])).toBeNull()
  })
})

describe('planeEquation', () => {
  it('satisfies a·x0 + b·y0 + c·z0 = d', () => {
    const p = planeFromPoints([2, 1, 0], [0, 3, 1], [1, 0, 4])!
    const eq = planeEquation(p)
    expect(eq.a * p.point[0] + eq.b * p.point[1] + eq.c * p.point[2]).toBeCloseTo(eq.d, 10)
  })
})

describe('projection onto plane', () => {
  it('projects a point above the xy-plane onto it', () => {
    const plane = planeFromPointNormal([0, 0, 0], [0, 0, 1])!
    const foot = projectPointOnPlane([3, 4, 7], plane)
    expect(foot).toEqual([3, 4, 0])
  })
  it('point on plane projects to itself', () => {
    const plane = planeFromPointNormal([1, 2, 3], [1, 1, 1])!
    const foot = projectPointOnPlane([1, 2, 3], plane)
    expect(sub(foot, [1, 2, 3]).every((x) => Math.abs(x) < 1e-9)).toBe(true)
  })
  it('signed distance is correct', () => {
    const plane = planeFromPointNormal([0, 0, 0], [0, 1, 0])!
    expect(pointPlaneDistance([5, 3, -2], plane)).toBeCloseTo(3, 10)
    expect(pointPlaneDistance([5, -3, -2], plane)).toBeCloseTo(-3, 10)
  })
})

describe('angle between planes', () => {
  it('xy and xz planes are perpendicular', () => {
    const p1 = planeFromPointNormal([0, 0, 0], [0, 0, 1])!
    const p2 = planeFromPointNormal([0, 0, 0], [0, 1, 0])!
    expect((angleBetweenPlanes(p1, p2) * 180) / Math.PI).toBeCloseTo(90, 8)
  })
})

describe('line-plane intersection', () => {
  it('z-axis crosses xy-plane at origin', () => {
    const plane = planeFromPointNormal([0, 0, 0], [0, 0, 1])!
    const hit = linePlaneIntersection([0, 0, -5], [0, 0, 1], plane)!
    expect(hit.point).toEqual([0, 0, 0])
    expect(hit.t).toBeCloseTo(5, 10)
  })
  it('parallel line returns null', () => {
    const plane = planeFromPointNormal([0, 0, 0], [0, 0, 1])!
    expect(linePlaneIntersection([1, 2, 3], [1, 0, 0], plane)).toBeNull()
  })
})

describe('projection onto line', () => {
  it('foot of perpendicular is on the line and error is perpendicular to it', () => {
    const r0: [number, number, number] = [1, 0, 2]
    const d: [number, number, number] = [2, 1, 0]
    const p: [number, number, number] = [4, 4, 5]
    const foot = projectPointOnLine(p, r0, d)!
    const err = sub(p, foot)
    const dotP = err[0] * d[0] + err[1] * d[1] + err[2] * d[2]
    expect(Math.abs(dotP)).toBeLessThan(1e-9)
  })
  it('null for zero direction', () => {
    expect(projectPointOnLine([0, 0, 0], [1, 1, 1], [0, 0, 0])).toBeNull()
  })
})
