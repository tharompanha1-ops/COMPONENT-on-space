import type { VizModeId } from '@/features/visualization/modes'

export interface BiText {
  km: string
  en: string
}

export interface LessonSection {
  heading: BiText
  body: BiText
  bullets?: BiText[]
  formulas?: string[]
}

export interface LessonQuizQ {
  prompt: BiText
  latex?: string
  choices: Array<{ text?: BiText | string; latex?: string }>
  answer: number
  explain?: BiText
}

export interface LessonWorked {
  problem: BiText
  steps: Array<{ latex?: string; text?: BiText }>
  answerLatex?: string
}

export interface Lesson {
  id: string
  num: number
  unit: 1 | 2 | 3 | 4
  vizMode?: VizModeId
  title: BiText
  sections: LessonSection[]
  keyFormulas: string[]
  worked: LessonWorked
  quiz: LessonQuizQ[]
  summary: BiText[]
}

export interface LessonUnit {
  id: 1 | 2 | 3 | 4
  titleKey: string
  descKey: string
}
