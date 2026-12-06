import type { Difficulty, Vec3 } from '@/types'
import {
  add,
  angleBetweenDeg,
  cross,
  distance,
  dot,
  magnitude,
  normalize,
  scale,
  scalarComponent,
  sub,
} from '@/mathematics/vectorOperations'
import { fmt, fmtVec } from '@/mathematics/vectorValidation'
import type { TKey } from '@/localization/en'

export interface PracticeQuestion {
  id: string
  kind: 'numeric' | 'triple' | 'mcq'
  topicKey: TKey
  difficulty: Difficulty
  prompt: { km: string; en: string }
  latex?: string
  choices?: Array<{ text?: { km: string; en: string } | string; latex?: string }>
  /** expected answers */
  answerScalar?: number
  answerVec?: Vec3
  answerIndex?: number
  tolerance?: number
  steps: string[]
}

// deterministic-ish RNG per question
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

let qCounter = 1

function randInt(rng: () => number, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

function randVec(rng: () => number, d: Difficulty): Vec3 {
  const range = d === 'easy' ? 5 : d === 'medium' ? 9 : 12
  if (d === 'hard') {
    // half-steps for decimals
    return [0, 1, 2].map(() => randInt(rng, -range * 2, range * 2) / 2) as Vec3
  }
  return [0, 1, 2].map(() => randInt(rng, -range, range)) as Vec3
}

function nonZeroVec(rng: () => number, d: Difficulty): Vec3 {
  for (let i = 0; i < 50; i++) {
    const v = randVec(rng, d)
    if (magnitude(v) > 1e-9) return v
  }
  return [1, 2, 3]
}

function nonParallelPair(rng: () => number, d: Difficulty): [Vec3, Vec3] {
  for (let i = 0; i < 50; i++) {
    const a = nonZeroVec(rng, d)
    const b = nonZeroVec(rng, d)
    if (magnitude(cross(a, b)) > 1e-6) return [a, b]
  }
  return [
    [1, 0, 0],
    [0, 1, 0],
  ]
}

function nonZeroPair(rng: () => number, d: Difficulty): [Vec3, Vec3] {
  return [nonZeroVec(rng, d), nonZeroVec(rng, d)]
}

const ltx = (v: Vec3) => `\\left(${fmt(v[0])},\\ ${fmt(v[1])},\\ ${fmt(v[2])}\\right)`

type Gen = (rng: () => number, d: Difficulty) => Omit<PracticeQuestion, 'id' | 'difficulty' | 'topicKey'>

const GENERATORS: Array<{ topicKey: TKey; gen: Gen }> = [
  {
    topicKey: 'calc.op.magnitude',
    gen: (rng, d) => {
      const a = nonZeroVec(rng, d)
      const m = magnitude(a)
      return {
        kind: 'numeric',
        prompt: { km: `រកប្រវែង |a| ដែល a = ${fmtVec(a)}`, en: `Find the magnitude |a| for a = ${fmtVec(a)}` },
        answerScalar: m,
        tolerance: 0.01,
        steps: [
          `|\\vec{a}| = \\sqrt{${fmt(a[0])}^2 + ${fmt(a[1])}^2 + ${fmt(a[2])}^2}`,
          `|\\vec{a}| = ${fmt(m)}`,
        ],
      }
    },
  },
  {
    topicKey: 'calc.op.add',
    gen: (rng, d) => {
      const [a, b] = nonZeroPair(rng, d)
      const r = add(a, b)
      const comp = randInt(rng, 0, 2)
      const names = ['x', 'y', 'z']
      return {
        kind: 'numeric',
        prompt: {
          km: `សមាសភាគ ${names[comp]} នៃ a + b ដែល a = ${fmtVec(a)}, b = ${fmtVec(b)}`,
          en: `The ${names[comp]}-component of a + b where a = ${fmtVec(a)}, b = ${fmtVec(b)}`,
        },
        answerScalar: r[comp],
        tolerance: 0.01,
        steps: [`\\vec{a}+\\vec{b} = ${ltx(r)}`, `\\Rightarrow (${names[comp]}) = ${fmt(r[comp])}`],
      }
    },
  },
  {
    topicKey: 'calc.op.sub',
    gen: (rng, d) => {
      const [a, b] = nonZeroPair(rng, d)
      const r = sub(a, b)
      return {
        kind: 'triple',
        prompt: { km: `គណនា a − b ដែល a = ${fmtVec(a)}, b = ${fmtVec(b)}`, en: `Compute a − b where a = ${fmtVec(a)}, b = ${fmtVec(b)}` },
        answerVec: r,
        tolerance: 0.01,
        steps: [`\\vec{a}-\\vec{b} = ${ltx(r)}`],
      }
    },
  },
  {
    topicKey: 'calc.op.scale',
    gen: (rng, d) => {
      const a = nonZeroVec(rng, d)
      const k = randInt(rng, -4, 4) || 2
      const r = scale(a, k)
      return {
        kind: 'triple',
        prompt: { km: `គណនា ${k}·a ដែល a = ${fmtVec(a)}`, en: `Compute ${k}·a where a = ${fmtVec(a)}` },
        answerVec: r,
        tolerance: 0.01,
        steps: [`${k}\\,\\vec{a} = ${ltx(r)}`],
      }
    },
  },
  {
    topicKey: 'calc.op.dot',
    gen: (rng, d) => {
      const [a, b] = nonZeroPair(rng, d)
      const r = dot(a, b)
      return {
        kind: 'numeric',
        prompt: { km: `គណនា a · b ដែល a = ${fmtVec(a)}, b = ${fmtVec(b)}`, en: `Compute a · b where a = ${fmtVec(a)}, b = ${fmtVec(b)}` },
        answerScalar: r,
        tolerance: 0.01,
        steps: [
          `\\vec{a}\\cdot\\vec{b} = (${fmt(a[0])})(${fmt(b[0])}) + (${fmt(a[1])})(${fmt(b[1])}) + (${fmt(a[2])})(${fmt(b[2])})`,
          `= ${fmt(r)}`,
        ],
      }
    },
  },
  {
    topicKey: 'calc.op.cross',
    gen: (rng, d) => {
      const [a, b] = nonParallelPair(rng, d)
      const r = cross(a, b)
      const comp = randInt(rng, 0, 2)
      const names = ['x', 'y', 'z']
      return {
        kind: 'numeric',
        prompt: {
          km: `សមាសភាគ ${names[comp]} នៃ a × b ដែល a = ${fmtVec(a)}, b = ${fmtVec(b)}`,
          en: `The ${names[comp]}-component of a × b where a = ${fmtVec(a)}, b = ${fmtVec(b)}`,
        },
        answerScalar: r[comp],
        tolerance: 0.01,
        steps: [`\\vec{a}\\times\\vec{b} = ${ltx(r)}`, `\\Rightarrow (${names[comp]}) = ${fmt(r[comp])}`],
      }
    },
  },
  {
    topicKey: 'calc.op.unit',
    gen: (rng, d) => {
      // unit vectors look best with integer magnitudes
      const known = d === 'easy' ? [[3, 4, 0], [0, 3, 4], [2, 0, 0]] : [[2, 4, 4], [6, 2, 3], [1, 2, 2]]
      const pick = known[randInt(rng, 0, known.length - 1)] as Vec3
      const u = normalize(pick)!
      return {
        kind: 'triple',
        prompt: { km: `រកវ៉ិចទ័រឯកតា â ដែល a = ${fmtVec(pick)}`, en: `Find the unit vector â for a = ${fmtVec(pick)}` },
        answerVec: u,
        tolerance: 0.01,
        steps: [`|\\vec{a}| = ${fmt(magnitude(pick))}`, `\\hat{a} = ${ltx(u)}`],
      }
    },
  },
  {
    topicKey: 'calc.op.angle',
    gen: (rng, d) => {
      const [a, b] = nonParallelPair(rng, d)
      const ang = angleBetweenDeg(a, b)!
      return {
        kind: 'numeric',
        prompt: {
          km: `មុំ (in °) រវាង a = ${fmtVec(a)} និង b = ${fmtVec(b)}`,
          en: `The angle (in °) between a = ${fmtVec(a)} and b = ${fmtVec(b)}`,
        },
        answerScalar: ang,
        tolerance: 0.2,
        steps: [
          `\\cos\\theta = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|} = ${fmt(dot(a, b) / (magnitude(a) * magnitude(b)), 4)}`,
          `\\theta = ${fmt(ang)}^\\circ`,
        ],
      }
    },
  },
  {
    topicKey: 'calc.op.distance',
    gen: (rng, d) => {
      const [a, b] = nonZeroPair(rng, d)
      const r = distance(a, b)
      return {
        kind: 'numeric',
        prompt: {
          km: `ចម្ងាយរវាងចំណុច P₁ = ${fmtVec(a)} និង P₂ = ${fmtVec(b)}`,
          en: `The distance between P₁ = ${fmtVec(a)} and P₂ = ${fmtVec(b)}`,
        },
        answerScalar: r,
        tolerance: 0.01,
        steps: [`d = ${fmt(r)}`],
      }
    },
  },
  {
    topicKey: 'calc.op.projection',
    gen: (rng, d) => {
      // clean projections: project onto an axis-like vector
      const bases: Vec3[] = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ]
      const b = bases[randInt(rng, 0, 2)]
      const a = nonZeroVec(rng, d)
      const s = scalarComponent(a, b)!
      return {
        kind: 'numeric',
        prompt: {
          km: `សមាសភាគស្កាឡារបស់ a លើ b ដែល a = ${fmtVec(a)}, b = ${fmtVec(b)}`,
          en: `The scalar component of a along b where a = ${fmtVec(a)}, b = ${fmtVec(b)}`,
        },
        answerScalar: s,
        tolerance: 0.01,
        steps: [`\\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|} = ${fmt(s)}`],
      }
    },
  },
]

/** Conceptual MCQs (formula + definition checks) */
const MCQS: Array<(rng: () => number) => Omit<PracticeQuestion, 'id' | 'difficulty'>> = [
  () => ({
    kind: 'mcq',
    topicKey: 'calc.op.dot',
    prompt: { km: 'របម្រឹងណាជាការគណនាផលគុណស្កាឡា?', en: 'Which formula computes the dot product?' },
    choices: [
      { latex: 'a_xb_x + a_yb_y + a_zb_z' },
      { latex: '|a||b|\\sin\\theta' },
      { latex: '(a_yb_z - a_zb_y,\\ \\dots)' },
    ],
    answerIndex: 0,
    steps: ['\\vec{a}\\cdot\\vec{b} = a_xb_x + a_yb_y + a_zb_z'],
  }),
  () => ({
    kind: 'mcq',
    topicKey: 'calc.op.cross',
    prompt: { km: 'ប្រវែងនៃ a × b គឺស្មើនឹងអ្វី?', en: '|a × b| equals…' },
    choices: [
      { latex: '|a||b|\\cos\\theta' },
      { latex: '|a||b|\\sin\\theta' },
      { latex: '|a| + |b|' },
    ],
    answerIndex: 1,
    steps: ['|\\vec{a}\\times\\vec{b}| = |\\vec{a}||\\vec{b}|\\sin\\theta'],
  }),
  () => ({
    kind: 'mcq',
    topicKey: 'calc.op.unit',
    prompt: { km: 'វ៉ិចទ័រឯកតារកបានដោយ…', en: 'A unit vector is obtained by…' },
    choices: [
      { latex: '\\dfrac{\\vec{a}}{|\\vec{a}|}' },
      { latex: '\\vec{a}\\cdot\\vec{b}' },
      { latex: '|\\vec{a}|\\,\\vec{a}' },
    ],
    answerIndex: 0,
    steps: ['\\hat{a} = \\dfrac{\\vec{a}}{|\\vec{a}|}'],
  }),
  () => ({
    kind: 'mcq',
    topicKey: 'calc.op.dot',
    prompt: { km: 'បើ a · b = 0 (មិនសូន្យ) វ៉ិចទ័រពីរ…', en: 'If a · b = 0 (both non-zero), the vectors are…' },
    choices: [
      { text: { km: 'កែងគ្នា', en: 'Perpendicular' } },
      { text: { km: 'ស្របគ្នា', en: 'Parallel' } },
      { text: { km: 'ដូចគ្នា', en: 'Equal' } },
    ],
    answerIndex: 0,
    steps: ['\\cos\\theta = 0 \\Rightarrow \\theta = 90^\\circ'],
  }),
  () => ({
    kind: 'mcq',
    topicKey: 'calc.op.add',
    prompt: { km: 'ផលបូកវ៉ិចទ័រ a + b ជាប្រភេទអ្វី?', en: 'a + b is…' },
    choices: [
      { text: { km: 'វ៉ិចទ័រ', en: 'A vector' } },
      { text: { km: 'ស្កាឡា', en: 'A scalar' } },
    ],
    answerIndex: 0,
    steps: ['\\vec{a}+\\vec{b} \\text{ — vector}'],
  }),
  () => ({
    kind: 'mcq',
    topicKey: 'calc.op.cross',
    prompt: { km: 'ផលគុណវ៉ិចទ័រ a × b ជាប្រភេទអ្វី?', en: 'a × b is…' },
    choices: [
      { text: { km: 'វ៉ិចទ័រកែងទាំង a និង b', en: 'A vector perpendicular to both a and b' } },
      { text: { km: 'ស្កាឡា', en: 'A scalar' } },
    ],
    answerIndex: 0,
    steps: ['\\vec{a}\\times\\vec{b} \\perp \\vec{a},\\ \\vec{b}'],
  }),
]

/** Generate one random question at the requested difficulty */
export function generateQuestion(difficulty: Difficulty): PracticeQuestion {
  const seed = Date.now() ^ Math.floor(Math.random() * 0xffffffff)
  const rng = mulberry32(seed)
  // 70% numeric/triple, 30% MCQ
  const useMcq = rng() < 0.3
  if (useMcq) {
    const g = MCQS[Math.floor(rng() * MCQS.length)]
    const data = g(rng)
    // shuffle choices deterministically
    const idxs = [0, 1, 2].filter((i) => i < (data.choices?.length ?? 0))
    for (let i = idxs.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      ;[idxs[i], idxs[j]] = [idxs[j], idxs[i]]
    }
    const choices = idxs.map((i) => data.choices![i])
    const answerIndex = idxs.indexOf(data.answerIndex!)
    return { ...data, id: `q${qCounter++}`, difficulty, choices, answerIndex }
  }
  const g = GENERATORS[Math.floor(rng() * GENERATORS.length)]
  const data = g.gen(rng, difficulty)
  return { ...data, id: `q${qCounter++}`, difficulty, topicKey: g.topicKey }
}

/** Check a numeric answer within tolerance */
export function checkNumeric(input: number, expected: number, tolerance = 0.01): boolean {
  return Math.abs(input - expected) <= tolerance
}

export function checkTriple(input: Vec3, expected: Vec3, tolerance = 0.01): boolean {
  return input.every((x, i) => Math.abs(x - expected[i]) <= tolerance)
}
