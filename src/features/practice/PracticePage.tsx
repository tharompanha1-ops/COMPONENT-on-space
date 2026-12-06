import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronRight, RotateCcw, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Panel, SectionTitle } from '@/components/ui/Panel'
import { Segmented } from '@/components/ui/Segmented'
import { TeX } from '@/components/ui/TeX'
import { useT } from '@/localization'
import { useProgress } from '@/state/progressStore'
import { checkNumeric, checkTriple, generateQuestion } from './generator'
import type { PracticeQuestion } from './generator'
import { fmt } from '@/mathematics/vectorValidation'
import { haptic } from '@/utils/cn'
import type { Difficulty, Vec3 } from '@/types'

/** Route: /practice */
export function PracticePage() {
  const t = useT()
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [question, setQuestion] = useState<PracticeQuestion>(() => generateQuestion('easy'))
  const [answerScalar, setAnswerScalar] = useState('')
  const [answerVec, setAnswerVec] = useState<Vec3>([0, 0, 0])
  const [choice, setChoice] = useState<number | null>(null)
  const [state, setState] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [showSteps, setShowSteps] = useState(false)
  const [streak, setStreak] = useState(0)

  const practice = useProgress((s) => s.practice)
  const recordPractice = useProgress((s) => s.recordPractice)

  const reset = (d: Difficulty = difficulty) => {
    setQuestion(generateQuestion(d))
    setAnswerScalar('')
    setAnswerVec([0, 0, 0])
    setChoice(null)
    setState('idle')
    setShowSteps(false)
  }

  const check = () => {
    let ok = false
    if (question.kind === 'numeric' && answerScalar.trim() !== '') {
      ok = checkNumeric(Number(answerScalar.replace(',', '.')), question.answerScalar!, question.tolerance)
    } else if (question.kind === 'triple') {
      ok = checkTriple(answerVec, question.answerVec!, question.tolerance)
    } else if (question.kind === 'mcq' && choice !== null) {
      ok = choice === question.answerIndex
    }
    setState(ok ? 'correct' : 'wrong')
    setShowSteps(true)
    setStreak((s) => (ok ? s + 1 : 0))
    recordPractice(difficulty, ok, ok ? streak + 1 : 0)
    haptic(ok ? [20, 40, 20] : [40])
  }

  const accuracy = useMemo(
    () => (practice.attempts > 0 ? Math.round((practice.correct / practice.attempts) * 100) : null),
    [practice],
  )

  return (
    <div className="mx-auto max-w-3xl">
      <SectionTitle title={t('prac.title')} subtitle={t('prac.sub')} className="mt-2" />

      {/* session stats */}
      <div className="mb-4 grid grid-cols-3 gap-2">
        <StatCard label={t('prac.score')} value={`${practice.correct}/${practice.attempts}`} />
        <StatCard label={t('prac.accuracy')} value={accuracy !== null ? `${accuracy}%` : '—'} />
        <StatCard label={t('prac.streak')} value={`${streak}`} />
      </div>

      <Panel className="mb-4 p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            ariaLabel={t('prac.difficulty')}
            value={difficulty}
            onChange={(v) => {
              setDifficulty(v)
              reset(v)
            }}
            options={[
              { value: 'easy', label: t('prac.easy') },
              { value: 'medium', label: t('prac.medium') },
              { value: 'hard', label: t('prac.hard') },
            ]}
          />
          <Button size="sm" variant="ghost" className="ml-auto" onClick={() => reset()}>
            <RotateCcw size={14} /> {t('prac.new')}
          </Button>
        </div>
      </Panel>

      <AnimatePresence mode="wait">
        <motion.div key={question.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
          <Panel className="mb-4 p-4 sm:p-5">
            <div className="mb-2 flex items-center gap-2">
              <span className="chip chip-active">{t(question.topicKey)}</span>
              <span className="chip">{t(`prac.${question.difficulty}` as never)}</span>
            </div>
            <p className="text-[14.5px] font-semibold leading-relaxed text-ink">
              {question.prompt.en}
              {question.latex && <TeX>{question.latex}</TeX>}
            </p>

            {/* inputs */}
            <div className="mt-4">
              {question.kind === 'numeric' && (
                <input
                  className="field text-lg font-bold tabular-nums"
                  style={{ maxWidth: 220 }}
                  inputMode="decimal"
                  placeholder={t('prac.numericHint')}
                  value={answerScalar}
                  disabled={state !== 'idle'}
                  onChange={(e) => setAnswerScalar(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && state === 'idle') check()
                  }}
                />
              )}
              {question.kind === 'triple' && (
                <div className="flex flex-wrap gap-2">
                  {[0, 1, 2].map((i) => (
                    <input
                      key={i}
                      className="field font-bold tabular-nums"
                      style={{ width: 110 }}
                      inputMode="decimal"
                      placeholder={['x', 'y', 'z'][i]}
                      value={String(answerVec[i])}
                      disabled={state !== 'idle'}
                      onChange={(e) => {
                        const next = [...answerVec] as Vec3
                        next[i] = Number(e.target.value.replace(',', '.'))
                        setAnswerVec(next)
                      }}
                    />
                  ))}
                </div>
              )}
              {question.kind === 'mcq' && (
                <div className="grid gap-2 sm:grid-cols-2">
                  {question.choices?.map((c, j) => {
                    const correct = j === question.answerIndex
                    const revealed = state !== 'idle'
                    const sel = choice === j
                    return (
                      <button
                        key={j}
                        type="button"
                        disabled={revealed}
                        onClick={() => setChoice(j)}
                        className={`rounded-xl border px-3 py-2.5 text-left text-[13px] font-semibold transition-colors ${
                          revealed && correct
                            ? 'border-[color-mix(in_srgb,var(--good)_55%,transparent)] bg-[color-mix(in_srgb,var(--good)_14%,transparent)] text-[var(--good)]'
                            : revealed && sel && !correct
                              ? 'border-[color-mix(in_srgb,var(--bad)_55%,transparent)] bg-[color-mix(in_srgb,var(--bad)_12%,transparent)] text-[var(--bad)]'
                              : sel
                                ? 'border-[color-mix(in_srgb,var(--accent)_55%,transparent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-ink'
                                : 'border-[var(--border)] bg-[var(--surface-3)] text-dim hover:text-ink'
                        }`}
                      >
                        {c.latex ? <TeX>{c.latex}</TeX> : typeof c.text === 'string' ? c.text : c.text?.en}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            {/* feedback */}
            {state !== 'idle' && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-[13.5px] font-bold ${
                  state === 'correct'
                    ? 'border-[color-mix(in_srgb,var(--good)_50%,transparent)] bg-[color-mix(in_srgb,var(--good)_12%,transparent)] text-[var(--good)]'
                    : 'border-[color-mix(in_srgb,var(--bad)_50%,transparent)] bg-[color-mix(in_srgb,var(--bad)_10%,transparent)] text-[var(--bad)]'
                }`}
              >
                {state === 'correct' ? <Check size={17} /> : <X size={17} />}
                {state === 'correct' ? t('prac.correct') : t('prac.incorrect')}
                {state === 'wrong' && question.kind !== 'mcq' && (
                  <span className="ml-auto font-mono text-[12px]" style={{ direction: 'ltr' }}>
                    {question.kind === 'numeric'
                      ? fmt(question.answerScalar!, 2)
                      : `(${question.answerVec!.map((x) => fmt(x, 2)).join(', ')})`}
                  </span>
                )}
              </motion.div>
            )}

            {/* actions */}
            <div className="mt-4 flex flex-wrap gap-2">
              {state === 'idle' ? (
                <Button
                  variant="primary"
                  onClick={check}
                  disabled={question.kind === 'numeric' ? !answerScalar.trim() : question.kind === 'mcq' ? choice === null : false}
                >
                  <Check size={16} /> {t('prac.check')}
                </Button>
              ) : (
                <Button variant="primary" onClick={() => reset()}>
                  {t('prac.nextQuestion')} <ChevronRight size={16} />
                </Button>
              )}
            </div>
          </Panel>
        </motion.div>
      </AnimatePresence>

      {/* solution steps */}
      {showSteps && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Panel className="mb-4 p-4">
            <h3 className="mb-2 font-khmer text-[14px] font-bold text-ink">{t('prac.solution')}</h3>
            <div className="space-y-2">
              {question.steps.map((s, i) => (
                <div key={i} className="tex-block rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
                  <TeX block>{s}</TeX>
                </div>
              ))}
            </div>
          </Panel>
        </motion.div>
      )}
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="acrylic rounded-2xl px-3 py-2.5 text-center">
      <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">{label}</div>
      <div className="mt-0.5 text-[17px] font-extrabold text-ink tabular-nums">{value}</div>
    </div>
  )
}
