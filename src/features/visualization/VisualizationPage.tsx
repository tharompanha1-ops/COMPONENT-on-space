import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { SectionTitle } from '@/components/ui/Panel'
import { useT } from '@/localization'
import { VIZ_MODES } from './modes'

/** Route: /visualize — mode picker grid */
export function VisualizationPage() {
  const t = useT()
  return (
    <div className="mx-auto max-w-5xl">
      <SectionTitle title={t('viz.title')} subtitle={t('viz.sub')} className="mt-2" />
      <h3 className="mb-3 font-khmer text-[13px] font-bold uppercase tracking-wider text-dim">{t('viz.chooseMode')}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {VIZ_MODES.map((m, i) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
            <Link to={`/visualize/${m.id}`} className="card-link flex h-full items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent/30 to-accent2/20 text-[var(--accent-2)]">
                <m.icon size={21} />
              </span>
              <span className="min-w-0">
                <span className="block font-khmer text-[15px] font-bold text-ink">{t(m.nameKey as never)}</span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-dim">{t(m.descKey as never)}</span>
              </span>
              <span className="ml-auto rounded-md border border-[var(--border)] px-1.5 py-0.5 text-[10px] font-bold text-dim">
                {String(i + 1).padStart(2, '0')}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
