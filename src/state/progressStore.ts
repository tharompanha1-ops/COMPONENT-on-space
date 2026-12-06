import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Difficulty } from '@/types'

interface LessonProgress {
  done: boolean
  quizBest: number // 0..100
}

interface PracticeStats {
  attempts: number
  correct: number
  bestStreak: number
  byDifficulty: Record<Difficulty, { attempts: number; correct: number }>
}

interface ProgressState {
  lessons: Record<string, LessonProgress>
  practice: PracticeStats
  markLessonDone: (id: string) => void
  setLessonIncomplete: (id: string) => void
  recordQuiz: (id: string, scorePct: number) => void
  recordPractice: (difficulty: Difficulty, correct: boolean, streak: number) => void
  reset: () => void
  lessonsDoneCount: () => number
}

const emptyPractice: PracticeStats = {
  attempts: 0,
  correct: 0,
  bestStreak: 0,
  byDifficulty: {
    easy: { attempts: 0, correct: 0 },
    medium: { attempts: 0, correct: 0 },
    hard: { attempts: 0, correct: 0 },
  },
}

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      lessons: {},
      practice: emptyPractice,

      markLessonDone: (id) =>
        set((s) => ({ lessons: { ...s.lessons, [id]: { ...s.lessons[id], done: true } } })),

      setLessonIncomplete: (id) =>
        set((s) => ({ lessons: { ...s.lessons, [id]: { ...s.lessons[id], done: false } } })),

      recordQuiz: (id, scorePct) =>
        set((s) => {
          const prev = s.lessons[id]
          return {
            lessons: {
              ...s.lessons,
              [id]: { done: prev?.done ?? false, quizBest: Math.max(prev?.quizBest ?? 0, scorePct) },
            },
          }
        }),

      recordPractice: (difficulty, correct, streak) =>
        set((s) => ({
          practice: {
            attempts: s.practice.attempts + 1,
            correct: s.practice.correct + (correct ? 1 : 0),
            bestStreak: Math.max(s.practice.bestStreak, streak),
            byDifficulty: {
              ...s.practice.byDifficulty,
              [difficulty]: {
                attempts: s.practice.byDifficulty[difficulty].attempts + 1,
                correct: s.practice.byDifficulty[difficulty].correct + (correct ? 1 : 0),
              },
            },
          },
        })),

      reset: () => set({ lessons: {}, practice: emptyPractice }),

      lessonsDoneCount: () => Object.values(get().lessons).filter((l) => l?.done).length,
    }),
    { name: 'v3l.progress' },
  ),
)

/** Overall completion: 70% lessons, 30% practice accuracy */
export function overallProgress(lessonsTotal: number): number {
  const s = useProgress.getState()
  const done = Object.values(s.lessons).filter((l) => l?.done).length
  const lessonPart = lessonsTotal > 0 ? done / lessonsTotal : 0
  const acc = s.practice.attempts > 0 ? s.practice.correct / s.practice.attempts : 0
  return Math.round((lessonPart * 0.7 + acc * 0.3) * 100)
}
