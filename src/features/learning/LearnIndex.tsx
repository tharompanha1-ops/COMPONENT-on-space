import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { SectionTitle } from '@/components/ui/Panel'
import { ProgressBar } from '@/components/ui/Progress'
import { useT } from '@/localization'
import { useProgress } from '@/state/progressStore'
import { LESSONS, UNITS, lessonsByUnit } from './content'

/** Route: /learn */
export function LearnIndex() {
  const t = useT()
  const lessonsState = useProgress((s) => s.lessons)
  const doneCount = LESSONS.filter((l) => lessonsState[l.id]?.done).length

  return (
    <div className="mx-auto max-w-5xl">
      <SectionTitle title={t('learn.title')} subtitle={t('learn.sub')} className="mt-2" />

      <div className="acrylic mb-5 rounded-2xl p-4">
        <div className="mb-2 flex items-center justify-between text-[13px] font-semibold">
          <span className="text-ink">{t('learn.progressOf', { done: doneCount, total: LESSONS.length })}</span>
          <span className="text-[var(--accent-2)]">{Math.round((doneCount / LESSONS.length) * 100)}%</span>
        </div>
        <ProgressBar value={(doneCount / LESSONS.length) * 100} />
      </div>

      {UNITS.map((unit) => {
        const lessons = lessonsByUnit(unit.id)
        return (
          <section key={unit.id} className="mb-6">
            <div className="mb-2.5 flex items-baseline gap-2">
              <span className="rounded-lg bg-gradient-to-br from-accent to-accent2 px-2 py-0.5 text-[11px] font-bold text-white">
                {String(unit.id).padStart(2, '0')}
              </span>
              <h3 className="font-display text-[16px] font-bold text-ink">{t(unit.titleKey as never)}</h3>
              <span className="hidden text-[12px] text-dim sm:block">{t(unit.descKey as never)}</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {lessons.map((lesson, i) => {
                const done = lessonsState[lesson.id]?.done
                const quizBest = lessonsState[lesson.id]?.quizBest ?? 0
                return (
                  <motion.div
                    key={lesson.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                  >
                    <Link to={`/learn/${lesson.id}`} className="card-link flex items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[13px] font-bold ${
                          done
                            ? 'bg-[color-mix(in_srgb,var(--good)_25%,transparent)] text-[var(--good)]'
                            : 'bg-[var(--surface-3)] text-dim'
                        }`}
                      >
                        {done ? <CheckCircle2 size={18} /> : String(lesson.num).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-khmer text-[13.5px] font-bold text-ink">
                          {lesson.title.en}
                        </span>
                        {quizBest > 0 && (
                          <span className="text-[11px] text-dim">
                            {t('learn.quiz')}: {quizBest}%
                          </span>
                        )}
                      </span>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )
}
