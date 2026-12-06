import type { Vec3 } from '@/types'
import { magnitude } from './vectorOperations'

export interface ParseResult {
  ok: boolean
  value?: Vec3
  error?: string
}

/**
 * Parse free-form user input into a Vec3.
 * Accepts separators: comma, semicolon, whitespace, brackets.
 * e.g. "1, 2, 3" · "(1 2 3)" · "1;2;3" · "-0.5, 2, 1e2"
 */
export function parseVector3(input: string): ParseResult {
  const cleaned = input.replace(/[()[\]{}]/g, ' ').trim()
  if (!cleaned) return { ok: false, error: 'empty' }
  const parts = cleaned.split(/[,;\s]+/).filter((s) => s.length > 0)
  if (parts.length !== 3) return { ok: false, error: 'count' }
  const nums = parts.map((p) => Number(p))
  for (const n of nums) {
    if (!Number.isFinite(n)) return { ok: false, error: 'nan' }
  }
  return { ok: true, value: nums as Vec3 }
}

/** Parse a single finite number, tolerant of surrounding spaces and commas */
export function parseNumber(input: string): number | null {
  const trimmed = input.trim()
  if (trimmed.length === 0) return null
  const n = Number(trimmed.replace(/,/g, '.'))
  return Number.isFinite(n) ? n : null
}

export function isFiniteVec(v: unknown): v is Vec3 {
  return (
    Array.isArray(v) &&
    v.length === 3 &&
    v.every((x) => typeof x === 'number' && Number.isFinite(x))
  )
}

/** Clamp a value into [min, max] */
export function clamp(x: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, x))
}

/** Clamp all components of a vector into [min, max] */
export function clampVec(v: Vec3, min: number, max: number): Vec3 {
  return [clamp(v[0], min, max), clamp(v[1], min, max), clamp(v[2], min, max)]
}

/** Round to a fixed number of decimals (default 2) — display only */
export function round(x: number, decimals = 2): number {
  const f = 10 ** decimals
  return Math.round(x * f) / f
}

export function roundVec(v: Vec3, decimals = 2): Vec3 {
  return [round(v[0], decimals), round(v[1], decimals), round(v[2], decimals)]
}

/**
 * Format a number for display: trims trailing zeros, keeps a stable number of
 * significant digits, and renders very small/large values in exponent form.
 */
export function fmt(x: number, decimals = 2): string {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const abs = Math.abs(x)
  if (abs >= 1e7 || abs < 1e-8) {
    return x.toExponential(2).replace(/e([+-])(\d+)/, 'e$1$2')
  }
  const r = round(x, decimals)
  let s = r.toFixed(decimals)
  if (s.includes('.')) s = s.replace(/\.?0+$/, '')
  // avoid "-0"
  if (Number(s) === 0) s = '0'
  return s
}

/** Format a vector as "(a, b, c)" */
export function fmtVec(v: Vec3, decimals = 2): string {
  return `(${fmt(v[0], decimals)}, ${fmt(v[1], decimals)}, ${fmt(v[2], decimals)})`
}

/** Format a vector for LaTeX: "\left(a,\ b,\ c\right)" */
export function fmtVecLatex(v: Vec3, decimals = 2): string {
  return `\\left(${fmt(v[0], decimals)},\\ ${fmt(v[1], decimals)},\\ ${fmt(v[2], decimals)}\\right)`
}

/**
 * i-j-k notation (plain text): "3î + 2ĵ − 1k̂".
 * Zero terms are omitted; an all-zero vector renders as "0".
 */
export function fmtIjk(v: Vec3, decimals = 2): string {
  const parts: string[] = []
  const units = ['î', 'ĵ', 'k̂'] as const
  for (let i = 0; i < 3; i++) {
    const x = v[i]
    if (Math.abs(x) < 0.5 / Math.pow(10, decimals)) continue
    const mag = fmt(Math.abs(x), decimals)
    if (parts.length === 0) {
      parts.push(`${x < 0 ? '−' : ''}${mag}${units[i]}`)
    } else {
      parts.push(`${x < 0 ? '−' : '+'} ${mag}${units[i]}`)
    }
  }
  return parts.length > 0 ? parts.join(' ') : '0'
}

/**
 * i-j-k notation (LaTeX): "3\\hat{\\imath} + 2\\hat{\\jmath} - 1\\hat{k}".
 * With a name: "\\vec{A} = 3\\hat{\\imath} + ...".
 */
export function ijkLatex(v: Vec3, decimals = 2, name?: string): string {
  const parts: string[] = []
  const units = ['\\hat{\\imath}', '\\hat{\\jmath}', '\\hat{k}'] as const
  for (let i = 0; i < 3; i++) {
    const x = v[i]
    if (Math.abs(x) < 0.5 / Math.pow(10, decimals)) continue
    const mag = fmt(Math.abs(x), decimals)
    if (parts.length === 0) {
      parts.push(`${x < 0 ? '-' : ''}${mag}\\,${units[i]}`)
    } else {
      parts.push(`${x < 0 ? '-' : '+'}\\ ${mag}\\,${units[i]}`)
    }
  }
  const rhs = parts.length > 0 ? parts.join(' ') : '0'
  return name ? `\\vec{${name}} = ${rhs}` : rhs
}

/** Format a signed number for LaTeX term joining (e.g. "+ 3", "− 2") */
export function fmtSigned(x: number, decimals = 2): string {
  const s = fmt(Math.abs(x), decimals)
  return x < 0 ? `- ${s}` : s
}

/** Human readable magnitude with fallback label */
export function fmtMagnitude(v: Vec3, decimals = 2): string {
  return fmt(magnitude(v), decimals)
}
