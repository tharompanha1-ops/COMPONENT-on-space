import { describe, expect, it } from 'vitest'
import { checkNumeric, checkTriple, generateQuestion } from '../generator'
import { magnitude } from '@/mathematics/vectorOperations'

describe('practice generator', () => {
  it('generates valid questions across difficulties', () => {
    for (const d of ['easy', 'medium', 'hard'] as const) {
      for (let i = 0; i < 30; i++) {
        const q = generateQuestion(d)
        expect(q.id).toBeTruthy()
        expect(q.prompt.km.length).toBeGreaterThan(0)
        expect(q.prompt.en.length).toBeGreaterThan(0)
        expect(q.steps.length).toBeGreaterThan(0)
        expect(['numeric', 'triple', 'mcq']).toContain(q.kind)
        if (q.kind === 'numeric') {
          expect(typeof q.answerScalar).toBe('number')
          expect(Number.isFinite(q.answerScalar as number)).toBe(true)
        }
        if (q.kind === 'triple') {
          expect(q.answerVec?.length).toBe(3)
          expect(q.answerVec?.every((x) => Number.isFinite(x))).toBe(true)
        }
        if (q.kind === 'mcq') {
          expect(q.choices?.length).toBeGreaterThan(1)
          expect(q.answerIndex).toBeGreaterThanOrEqual(0)
          expect(q.answerIndex).toBeLessThan(q.choices!.length)
        }
      }
    }
  })

  it('unit vector questions have |â| = 1', () => {
    for (let i = 0; i < 20; i++) {
      const q = generateQuestion('easy')
      if (q.topicKey === 'calc.op.unit' && q.answerVec) {
        expect(magnitude(q.answerVec)).toBeCloseTo(1, 6)
      }
    }
  })

  it('angle questions are within 0..180', () => {
    for (let i = 0; i < 20; i++) {
      const q = generateQuestion('medium')
      if (q.topicKey === 'calc.op.angle' && typeof q.answerScalar === 'number') {
        expect(q.answerScalar).toBeGreaterThanOrEqual(0)
        expect(q.answerScalar).toBeLessThanOrEqual(180)
      }
    }
  })

  it('checkNumeric / checkTriple tolerate rounding', () => {
    expect(checkNumeric(5, 5.005, 0.01)).toBe(true)
    expect(checkNumeric(5, 5.02, 0.01)).toBe(false)
    expect(checkTriple([1, 2, 3], [1.005, 1.995, 3.0], 0.01)).toBe(true)
    expect(checkTriple([1, 2, 3], [1.1, 2, 3], 0.01)).toBe(false)
  })
})
