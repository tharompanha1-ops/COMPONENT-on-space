import { LESSONS_1 } from './lessons1'
import { LESSONS_2 } from './lessons2'
import { LESSONS_3 } from './lessons3'
import type { Lesson, LessonUnit } from './types'

export const LESSONS: Lesson[] = [...LESSONS_1, ...LESSONS_2, ...LESSONS_3]

export const UNITS: LessonUnit[] = [
  { id: 1, titleKey: 'home.unit1', descKey: 'home.unit1desc' },
  { id: 2, titleKey: 'home.unit2', descKey: 'home.unit2desc' },
  { id: 3, titleKey: 'home.unit3', descKey: 'home.unit3desc' },
  { id: 4, titleKey: 'home.unit4', descKey: 'home.unit4desc' },
]

export function lessonsByUnit(unit: number): Lesson[] {
  return LESSONS.filter((l) => l.unit === unit)
}

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}

export type { Lesson, LessonUnit }
