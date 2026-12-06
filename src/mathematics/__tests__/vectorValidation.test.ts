import { describe, expect, it } from 'vitest'
import { clamp, fmt, fmtVec, parseNumber, parseVector3, round } from '../vectorValidation'

describe('parseVector3', () => {
  it('parses comma separated input', () => {
    expect(parseVector3('1, 2, 3')).toEqual({ ok: true, value: [1, 2, 3] })
  })
  it('parses bracketed input', () => {
    expect(parseVector3('(1, 2, 3)')).toEqual({ ok: true, value: [1, 2, 3] })
  })
  it('parses semicolon separated input', () => {
    expect(parseVector3('1;2;3')).toEqual({ ok: true, value: [1, 2, 3] })
  })
  it('parses whitespace separated input', () => {
    expect(parseVector3('1 2 3')).toEqual({ ok: true, value: [1, 2, 3] })
  })
  it('parses negatives and decimals and exponents', () => {
    expect(parseVector3('-0.5, 2, 1e2')).toEqual({ ok: true, value: [-0.5, 2, 100] })
  })
  it('rejects wrong component count', () => {
    expect(parseVector3('1, 2').ok).toBe(false)
    expect(parseVector3('1, 2, 3, 4').ok).toBe(false)
  })
  it('rejects non numeric input', () => {
    expect(parseVector3('a, b, c').ok).toBe(false)
    expect(parseVector3('1, NaN, 3').ok).toBe(false)
  })
  it('rejects empty input', () => {
    expect(parseVector3('   ').ok).toBe(false)
  })
})

describe('parseNumber', () => {
  it('parses valid numbers', () => {
    expect(parseNumber('3.14')).toBeCloseTo(3.14, 10)
    expect(parseNumber(' -2 ')).toBe(-2)
  })
  it('rejects invalid numbers', () => {
    expect(parseNumber('abc')).toBeNull()
    expect(parseNumber('')).toBeNull()
  })
})

describe('fmt', () => {
  it('trims trailing zeros', () => {
    expect(fmt(3.0)).toBe('3')
    expect(fmt(3.5)).toBe('3.5')
    expect(fmt(-2.25)).toBe('-2.25')
  })
  it('handles zero', () => {
    expect(fmt(0)).toBe('0')
    expect(fmt(-0.0000001)).toBe('0')
  })
  it('uses exponent notation for extremes', () => {
    expect(fmt(2e8)).toContain('e+8')
    expect(fmt(3e-9)).toContain('e-9')
  })
  it('non finite renders as dash', () => {
    expect(fmt(NaN)).toBe('—')
    expect(fmt(Infinity)).toBe('—')
  })
  it('fmtVec formats components', () => {
    expect(fmtVec([1, 2.5, -3])).toBe('(1, 2.5, -3)')
  })
})

describe('round / clamp', () => {
  it('rounds to decimals', () => {
    expect(round(3.14159, 2)).toBeCloseTo(3.14, 10)
    expect(round(2.675, 2)).toBeCloseTo(2.68, 10)
  })
  it('clamps into range', () => {
    expect(clamp(5, 0, 3)).toBe(3)
    expect(clamp(-5, 0, 3)).toBe(0)
    expect(clamp(2, 0, 3)).toBe(2)
  })
})
