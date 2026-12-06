import { describe, expect, it } from 'vitest'
import { countObjects, makeExport, validateImported } from '../sceneIO'
import type { SceneSnapshot } from '@/types'

const goodSnapshot: SceneSnapshot = {
  points: [
    { id: 'p1', type: 'point', name: 'A', color: '#22d3ee', visible: true, position: [1, 2, 3] },
  ],
  vectors: [
    {
      id: 'v1',
      type: 'vector',
      name: 'AB',
      color: '#3b82f6',
      visible: true,
      from: { kind: 'point', id: 'p1' },
      to: { kind: 'abs', pos: [4, 5, 6] },
    },
  ],
  lines: [],
  planes: [],
}

describe('scene IO validation', () => {
  it('accepts a valid export round-trip', () => {
    const exported = makeExport('test', goodSnapshot)
    const result = validateImported(JSON.parse(JSON.stringify(exported)))
    expect(result.ok).toBe(true)
    expect(result.scene?.objects.points.length).toBe(1)
    expect(result.scene?.objects.vectors.length).toBe(1)
    expect(countObjects(result.scene!.objects)).toBe(2)
  })

  it('rejects foreign apps', () => {
    expect(validateImported({ app: 'other', version: 1 }).ok).toBe(false)
    expect(validateImported({}).ok).toBe(false)
    expect(validateImported(null)).toEqual({ ok: false, error: 'not-object' })
  })

  it('rejects wrong versions', () => {
    expect(validateImported({ app: 'vector3d-lab', version: 99 }).ok).toBe(false)
  })

  it('sanitizes bad numbers to safe defaults', () => {
    const exported = makeExport('weird', {
      points: [{ id: 'p1', type: 'point', name: 'X', color: 'not-a-color', visible: true, position: [9999, NaN, -9999] }],
      vectors: [],
      lines: [],
      planes: [],
    })
    const result = validateImported(exported)
    expect(result.ok).toBe(true)
    const p = result.scene!.objects.points[0]
    expect(p.color).toBe('#22d3ee')
    expect(p.position.every((x) => Number.isFinite(x))).toBe(true)
    expect(Math.abs(p.position[0])).toBeLessThanOrEqual(1000)
  })

  it('normalizes plane normals', () => {
    const exported = makeExport('plane', {
      points: [],
      vectors: [],
      lines: [],
      planes: [{ id: 'pl1', type: 'plane', name: 'Π1', color: '#34d399', visible: true, point: { kind: 'abs', pos: [0, 0, 0] }, normal: [0, 0, 10] }],
    })
    const result = validateImported(exported)
    expect(result.ok).toBe(true)
    const pl = result.scene!.objects.planes[0]
    const len = Math.hypot(pl.normal[0], pl.normal[1], pl.normal[2])
    expect(len).toBeCloseTo(1, 10)
  })

  it('rejects too many objects', () => {
    const many: SceneSnapshot['points'] = Array.from({ length: 81 }, (_, i) => ({
      id: `p${i}`,
      type: 'point' as const,
      name: `P${i}`,
      color: '#22d3ee',
      visible: true,
      position: [0, 0, 0] as [number, number, number],
    }))
    const exported = makeExport('big', { points: many, vectors: [], lines: [], planes: [] })
    expect(validateImported(exported).ok).toBe(false)
  })

  it('handles truncated/missing fields gracefully', () => {
    const result = validateImported({
      app: 'vector3d-lab',
      version: 1,
      name: 'partial',
      objects: { points: [{ garbage: true }], vectors: [{}] },
    })
    expect(result.ok).toBe(true)
    expect(result.scene?.objects.points[0].name).toBe('P')
    expect(result.scene?.objects.points[0].position).toEqual([0, 0, 0])
    expect(result.scene?.objects.vectors[0].from.kind).toBe('abs')
  })
})
