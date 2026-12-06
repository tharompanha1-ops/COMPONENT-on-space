import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, ChevronLeft, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'
import { Panel, SectionTitle } from '@/components/ui/Panel'
import { TeX } from '@/components/ui/TeX'
import { useT } from '@/localization'
import { useProgress } from '@/state/progressStore'
import { toastSuccess } from '@/state/toastStore'
import { LESSONS, lessonById } from './content'
import type { LessonQuizQ } from './content/types'
import { haptic } from '@/utils/cn'

/** Route: /learn/:lessonId */
export function LessonPage() {
  const { lessonId } = useParams<{ lessonId: string }>()
  const t = useT()
  const navigate = useNavigate()
  const lesson = lessonById(lessonId ?? '')
  const lessonsState = useProgress((s) => s.lessons)
  const markDone = useProgress((s) => s.markLessonDone)
  const setIncomplete = useProgress((s) => s.setLessonIncomplete)
  const recordQuiz = useProgress((s) => s.recordQuiz)

  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({})
  const [quizChecked, setQuizChecked] = useState(false)

  if (!lesson) {
    return (
      <div className="mx-auto max-w-3xl py-10 text-center">
        <p className="text-dim">{t('err.generic')}</p>
      </div>
    )
  }

  const idx = LESSONS.findIndex((l) => l.id === lesson.id)
  const prev = idx > 0 ? LESSONS[idx - 1] : null
  const next = idx < LESSONS.length - 1 ? LESSONS[idx + 1] : null
  const done = lessonsState[lesson.id]?.done ?? false

  const allAnswered = lesson.quiz.every((_, i) => quizAnswers[i] !== undefined)
  const correctCount = lesson.quiz.filter((q, i) => quizAnswers[i] === q.answer).length

  const checkQuiz = () => {
    if (!allAnswered) return
    setQuizChecked(true)
    recordQuiz(lesson.id, Math.round((correctCount / lesson.quiz.length) * 100))
    haptic(correctCount === lesson.quiz.length ? [20, 40, 20] : 15)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-center gap-2">
        <Link to="/learn" className="btn btn-ghost !min-h-[36px] !px-2 text-[12.5px] font-bold">
          <ChevronLeft size={16} /> {t('learn.lessons')}
        </Link>
        <span className="chip">{t('learn.lesson')} {String(lesson.num).padStart(2, '0')}</span>
      </div>

      <SectionTitle title={lesson.title.en} className="mt-2" />

      {/* sections */}
      {lesson.sections.map((sec, i) => (
        <Panel key={i} className="mb-4 p-4 sm:p-5">
          <h3 className="mb-2 font-khmer text-[16px] font-bold text-[var(--accent-2)]">{sec.heading.en}</h3>
          <p className="text-[14px] leading-relaxed text-ink">{sec.body.en}</p>
          {sec.bullets && (
            <ul className="mt-2 space-y-1.5">
              {sec.bullets.map((b, j) => (
                <li key={j} className="flex items-start gap-2 text-[13.5px] text-dim">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-2)]" />
                  {b.en}
                </li>
              ))}
            </ul>
          )}
          {sec.formulas && (
            <div className="mt-3 space-y-1.5">
              {sec.formulas.map((f, j) => (
                <div key={j} className="tex-block rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
                  <TeX block>{f}</TeX>
                </div>
              ))}
            </div>
          )}
        </Panel>
      ))}

      {/* key formulas */}
      {lesson.keyFormulas.length > 0 && (
        <Panel className="mb-4 p-4">
          <h3 className="mb-2 font-khmer text-[15px] font-bold text-ink">{t('learn.formulas')}</h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {lesson.keyFormulas.map((f, j) => (
              <div key={j} className="tex-block rounded-xl border border-[color-mix(in_srgb,var(--accent)_35%,transparent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)] px-3 py-2">
                <TeX block>{f}</TeX>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {/* worked example */}
      <Panel className="mb-4 p-4 sm:p-5">
        <h3 className="mb-2 font-khmer text-[15px] font-bold text-ink">{t('learn.example')}</h3>
        <div className="mb-3 rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5">
          <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">{t('learn.problem')}</div>
          <p className="mt-1 text-[14px] font-semibold text-ink">{lesson.worked.problem.en}</p>
        </div>
        <div className="space-y-2">
          {lesson.worked.steps.map((st, j) => (
            <div key={j} className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
              {st.latex && <TeX block>{st.latex}</TeX>}
              {st.text && <p className="text-[13.5px] text-dim">{st.text.en}</p>}
            </div>
          ))}
          {lesson.worked.answerLatex && (
            <div className="rounded-xl border border-[color-mix(in_srgb,var(--good)_45%,transparent)] bg-[color-mix(in_srgb,var(--good)_10%,transparent)] px-3 py-2.5">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--good)]">{t('learn.solution')}</div>
              <TeX block>{lesson.worked.answerLatex}</TeX>
            </div>
          )}
        </div>
      </Panel>

      {/* interactive link */}
      {lesson.vizMode && (
        <div className="mb-4 flex flex-wrap gap-2">
          <Link to={`/visualize/${lesson.vizMode}`} className="btn btn-acrylic">
            <ExternalLink size={15} /> {t('learn.openInViz')}
          </Link>
        </div>
      )}

      {/* quiz */}
      <Panel className="mb-4 p-4 sm:p-5">
        <h3 className="mb-3 font-khmer text-[15px] font-bold text-ink">{t('learn.quiz')}</h3>
        <div className="space-y-4">
          {lesson.quiz.map((q, i) => (
            <QuizItem
              key={i}
              q={q}
              index={i}
              checked={quizChecked}
              selected={quizAnswers[i]}
              onSelect={(choice) => {
                setQuizAnswers((prev) => ({ ...prev, [i]: choice }))
                setQuizChecked(false)
              }}
            />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button variant="primary" onClick={checkQuiz} disabled={!allAnswered}>
            {t('learn.checkQuiz')}
          </Button>
          {quizChecked && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-[13px] font-bold text-ink"
            >
              {t('learn.quizScore', { score: correctCount, total: lesson.quiz.length })}
            </motion.span>
          )}
        </div>
      </Panel>

      {/* summary */}
      <Panel className="mb-4 p-4">
        <h3 className="mb-2 font-khmer text-[15px] font-bold text-ink">{t('learn.summary')}</h3>
        <ul className="space-y-1.5">
          {lesson.summary.map((s, j) => (
            <li key={j} className="flex items-start gap-2 text-[13.5px] text-dim">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-[var(--good)]" />
              <span style={{ direction: 'ltr' }}>{s.en}</span>
            </li>
          ))}
        </ul>
      </Panel>

      {/* complete + nav */}
      <div className="mb-6 flex flex-wrap items-center gap-2">
        <Button
          variant={done ? 'acrylic' : 'primary'}
          onClick={() => {
            if (done) setIncomplete(lesson.id)
            else if (quizChecked) {
              markDone(lesson.id)
              toastSuccess('learn.completed')
            }
          }}
          disabled={!done && !quizChecked}
        >
          <CheckCircle2 size={16} /> {done ? t('learn.completed') : t('learn.markComplete')}
        </Button>
        {!done && !quizChecked && <span className="text-[11.5px] text-dim">{t('learn.finishFirst')}</span>}
        <div className="ml-auto flex gap-2">
          {prev && (
            <Button size="sm" onClick={() => navigate(`/learn/${prev.id}`)}>
              <ArrowLeft size={14} /> {t('learn.prevLesson')}
            </Button>
          )}
          {next && (
            <Button size="sm" onClick={() => navigate(`/learn/${next.id}`)}>
              {t('learn.nextLesson')} <ArrowRight size={14} />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function QuizItem({
  q,
  index,
  checked,
  selected,
  onSelect,
}: {
  q: LessonQuizQ
  index: number
  checked: boolean
  selected?: number
  onSelect: (choice: number) => void
}) {
  return (
    <div>
      <p className="mb-2 text-[13.5px] font-semibold text-ink">
        {index + 1}. {q.prompt.en}
        {q.latex && (
          <span className="ml-1">
            <TeX>{q.latex}</TeX>
          </span>
        )}
      </p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {q.choices.map((c, j) => {
          const isSel = selected === j
          const correct = checked && j === q.answer
          const wrongSel = checked && isSel && j !== q.answer
          return (
            <button
              key={j}
              type="button"
              onClick={() => onSelect(j)}
              className={`rounded-xl border px-3 py-2 text-left text-[13px] font-semibold transition-colors ${
                correct
                  ? 'border-[color-mix(in_srgb,var(--good)_55%,transparent)] bg-[color-mix(in_srgb,var(--good)_14%,transparent)] text-[var(--good)]'
                  : wrongSel
                    ? 'border-[color-mix(in_srgb,var(--bad)_55%,transparent)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-[var(--bad)]'
                    : isSel
                      ? 'border-[color-mix(in_srgb,var(--accent)_55%,transparent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-ink'
                      : 'border-[var(--border)] bg-[var(--surface-3)] text-dim hover:text-ink'
              }`}
            >
              {c.latex ? <TeX>{c.latex}</TeX> : typeof c.text === 'string' ? c.text : c.text?.en}
            </button>
          )
        })}
      </div>
      {checked && q.explain && (
        <div className="mt-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-3)] px-3 py-1.5 text-[12px] text-dim">
          {q.explain.en}
        </div>
      )}
    </div>
  )
}
