import { describe, expect, it } from 'vitest'
import { normalFrom3Points, objectCenter, nextPointName, resolveEnd } from '../sceneMath'
import { magnitude } from '../vectorOperations'
import type { PointObj, VectorObj } from '@/types'

const point = (id: string, name: string, position: [number, number, number]): PointObj => ({
  id,
  type: 'point',
  name,
  color: '#22d3ee',
  visible: true,
  position,
})

describe('resolveEnd', () => {
  it('resolves point references', () => {
    const points = [point('p1', 'A', [1, 2, 3])]
    expect(resolveEnd({ kind: 'point', id: 'p1' }, points)).toEqual([1, 2, 3])
  })
  it('resolves absolute coordinates', () => {
    expect(resolveEnd({ kind: 'abs', pos: [4, 5, 6] }, [])).toEqual([4, 5, 6])
  })
  it('missing point falls back to origin (defensive)', () => {
    expect(resolveEnd({ kind: 'point', id: 'nope' }, [])).toEqual([0, 0, 0])
  })
})

describe('nextPointName', () => {
  it('follows the alphabet', () => {
    expect(nextPointName([])).toBe('A')
    expect(nextPointName(['A'])).toBe('B')
    expect(nextPointName(['A', 'B', 'D'])).toBe('C')
  })
  it('wraps to a suffix after Z', () => {
    const all = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
    expect(nextPointName(all)).toBe('A2')
    expect(nextPointName([...all, 'A2'])).toBe('B2')
  })
})

describe('normalFrom3Points', () => {
  it('computes unit normal', () => {
    const n = normalFrom3Points([0, 0, 0], [2, 0, 0], [0, 3, 0])!
    expect(magnitude(n)).toBeCloseTo(1, 10)
    expect(Math.abs(n[2])).toBeCloseTo(1, 10)
  })
  it('null for collinear points', () => {
    expect(normalFrom3Points([0, 0, 0], [1, 1, 1], [3, 3, 3])).toBeNull()
  })
})

describe('objectCenter', () => {
  it('computes the midpoint of a vector', () => {
    const v: VectorObj = {
      id: 'v1',
      type: 'vector' as const,
      name: 'AB',
      color: '#3b82f6',
      visible: true,
      from: { kind: 'point', id: 'p1' } as const,
      to: { kind: 'point', id: 'p2' } as const,
    }
    const points = [point('p1', 'A', [0, 0, 0]), point('p2', 'B', [2, 4, 6])]
    expect(objectCenter(v, points)).toEqual([1, 2, 3])
  })
  it('returns point position for points', () => {
    const p = point('p1', 'A', [9, 8, 7])
    expect(objectCenter(p, [p])).toEqual([9, 8, 7])
  })
})
