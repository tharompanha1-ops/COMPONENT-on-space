import { describe, expect, it } from 'vitest'
import { LESSONS, UNITS, lessonsByUnit, lessonById } from '../content'

describe('lesson content integrity', () => {
  it('has exactly 19 lessons with unique ids', () => {
    expect(LESSONS.length).toBe(19)
    const ids = new Set(LESSONS.map((l) => l.id))
    expect(ids.size).toBe(19)
  })

  it('lessons are numbered 1..19 in order', () => {
    LESSONS.forEach((l, i) => expect(l.num).toBe(i + 1))
  })

  it('every lesson has bilingual content and quiz', () => {
    for (const l of LESSONS) {
      expect(l.title.km.length).toBeGreaterThan(0)
      expect(l.title.en.length).toBeGreaterThan(0)
      expect(l.sections.length).toBeGreaterThan(0)
      expect(l.keyFormulas.length).toBeGreaterThan(0)
      expect(l.worked.problem.km.length).toBeGreaterThan(0)
      expect(l.quiz.length).toBeGreaterThan(0)
      expect(l.summary.length).toBeGreaterThan(0)
      for (const s of l.sections) {
        expect(s.heading.km.length).toBeGreaterThan(0)
        expect(s.body.km.length).toBeGreaterThan(0)
      }
    }
  })

  it('quiz answers point to valid choices', () => {
    for (const l of LESSONS) {
      for (const q of l.quiz) {
        expect(q.choices.length).toBeGreaterThan(0)
        expect(q.answer).toBeGreaterThanOrEqual(0)
        expect(q.answer).toBeLessThan(q.choices.length)
      }
    }
  })

  it('units cover all lessons', () => {
    const all = UNITS.flatMap((u) => lessonsByUnit(u.id))
    expect(all.length).toBe(LESSONS.length)
  })

  it('lessonById finds lessons', () => {
    expect(lessonById('intro')?.num).toBe(1)
    expect(lessonById('nope')).toBeUndefined()
  })

  it('vizMode references are valid when present', () => {
    const valid = new Set([
      'single', 'addition', 'subtraction', 'dot', 'cross', 'projection', 'angle', 'components', 'line3d', 'plane3d',
    ])
    for (const l of LESSONS) {
      if (l.vizMode) expect(valid.has(l.vizMode), `${l.id} -> ${l.vizMode}`).toBe(true)
    }
  })
})
