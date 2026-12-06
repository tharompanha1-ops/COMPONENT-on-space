import { BookOpen, GraduationCap, Target, Trash2, TrendingUp } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Panel, SectionTitle } from '@/components/ui/Panel'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { useT } from '@/localization'
import { useProgress, overallProgress } from '@/state/progressStore'
import { LESSONS } from '@/features/learning/content'

/** Route: /progress */
export function ProgressPage() {
  const t = useT()
  const lessonsState = useProgress((s) => s.lessons)
  const practice = useProgress((s) => s.practice)
  const reset = useProgress((s) => s.reset)

  const done = LESSONS.filter((l) => lessonsState[l.id]?.done).length
  const overall = overallProgress(LESSONS.length)
  const quizVals = Object.values(lessonsState).filter((l) => l?.quizBest > 0).map((l) => l.quizBest)
  const quizAvg = quizVals.length > 0 ? Math.round(quizVals.reduce((a, b) => a + b, 0) / quizVals.length) : null
  const acc = practice.attempts > 0 ? Math.round((practice.correct / practice.attempts) * 100) : null
  const hasData = done > 0 || practice.attempts > 0

  return (
    <div className="mx-auto max-w-4xl">
      <SectionTitle title={t('prog.title')} subtitle={t('prog.sub')} className="mt-2" />

      {!hasData ? (
        <Panel className="p-8 text-center">
          <GraduationCap size={36} className="mx-auto mb-3 text-dim" />
          <p className="mx-auto max-w-sm text-[13.5px] leading-relaxed text-dim">{t('prog.empty')}</p>
        </Panel>
      ) : (
        <>
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Panel className="flex items-center gap-5 p-5">
              <ProgressRing value={overall} size={110} stroke={9}>
                <span className="text-[22px] font-extrabold text-ink tabular-nums">{overall}%</span>
                <span className="text-[10px] font-bold text-dim">{t('prog.overall')}</span>
              </ProgressRing>
              <div className="min-w-[150px] flex-1 space-y-2.5">
                <Stat icon={<BookOpen size={14} />} label={t('prog.lessonsDone')} value={`${done}/${LESSONS.length}`} />
                <Stat icon={<Target size={14} />} label={t('prog.quizAvg')} value={quizAvg !== null ? `${quizAvg}%` : '—'} />
                <Stat icon={<TrendingUp size={14} />} label={t('prac.pracAccuracy')} value={acc !== null ? `${acc}%` : '—'} />
              </div>
            </Panel>
            <Panel className="p-5">
              <h3 className="mb-3 font-khmer text-[14px] font-bold text-ink">{t('prac.session')}</h3>
              <div className="grid grid-cols-2 gap-2.5">
                <StatBox label={t('prog.attempts')} value={String(practice.attempts)} />
                <StatBox label={t('prog.correct')} value={String(practice.correct)} />
                <StatBox label={t('prog.bestStreak')} value={String(practice.bestStreak)} />
                <StatBox label={t('prac.accuracy')} value={acc !== null ? `${acc}%` : '—'} />
              </div>
            </Panel>
          </div>

          {/* by difficulty */}
          <Panel className="mb-4 p-5">
            <h3 className="mb-3 font-khmer text-[14px] font-bold text-ink">{t('prog.byDifficulty')}</h3>
            <div className="space-y-3">
              {(['easy', 'medium', 'hard'] as const).map((d) => {
                const s = practice.byDifficulty[d]
                const pct = s.attempts > 0 ? Math.round((s.correct / s.attempts) * 100) : 0
                return (
                  <div key={d}>
                    <div className="mb-1 flex justify-between text-[12px] font-semibold">
                      <span className="text-ink">{t(`prac.${d}` as never)}</span>
                      <span className="text-dim">
                        {s.correct}/{s.attempts} · {pct}%
                      </span>
                    </div>
                    <ProgressBar value={pct} />
                  </div>
                )
              })}
            </div>
          </Panel>

          {/* lessons checklist */}
          <Panel className="mb-4 p-5">
            <h3 className="mb-3 font-khmer text-[14px] font-bold text-ink">{t('learn.lessons')}</h3>
            <div className="space-y-2">
              {LESSONS.map((l) => {
                const st = lessonsState[l.id]
                return (
                  <div key={l.id} className="flex items-center gap-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-lg text-[11px] font-bold ${st?.done ? 'bg-[color-mix(in_srgb,var(--good)_25%,transparent)] text-[var(--good)]' : 'bg-[var(--surface-2)] text-dim'}`}>
                      {String(l.num).padStart(2, '0')}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{l.title.en}</span>
                    {st?.quizBest ? <span className="text-[11px] font-bold text-[var(--accent-2)]">quiz {st.quizBest}%</span> : null}
                    <span className={`text-[11px] font-bold ${st?.done ? 'text-[var(--good)]' : 'text-dim'}`}>
                      {st?.done ? '✓' : '—'}
                    </span>
                  </div>
                )
              })}
            </div>
          </Panel>

          <div className="mb-8 flex justify-end">
            <Button
              variant="danger"
              size="sm"
              onClick={() => {
                if (window.confirm(t('prog.resetConfirm'))) reset()
              }}
            >
              <Trash2 size={15} /> {t('prog.resetBtn')}
            </Button>
          </div>
        </>
      )}
    </div>
  )
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-[13px]">
      <span className="text-[var(--accent-2)]">{icon}</span>
      <span className="text-dim">{label}</span>
      <span className="ml-auto font-bold text-ink tabular-nums">{value}</span>
    </div>
  )
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5 text-center">
      <div className="text-[10px] font-bold uppercase tracking-wider text-dim">{label}</div>
      <div className="mt-0.5 text-[16px] font-extrabold text-ink tabular-nums">{value}</div>
    </div>
  )
}
