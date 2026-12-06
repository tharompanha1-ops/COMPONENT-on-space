import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { useToast } from '@/state/toastStore'
import { useT } from '@/localization'
import { cn } from '@/utils/cn'

export function Toasts() {
  const toasts = useToast((s) => s.toasts)
  const t = useT()
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[64px] z-[100] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className={cn(
              'acrylic-2 pointer-events-auto flex max-w-md items-center gap-2.5 rounded-2xl px-4 py-2.5 text-[13.5px] font-semibold shadow-acryLg',
              toast.kind === 'error' && 'text-[var(--bad)]',
              toast.kind === 'success' && 'text-[var(--good)]',
              toast.kind === 'info' && 'text-ink',
            )}
            role="status"
          >
            {toast.kind === 'error' ? (
              <AlertTriangle size={17} className="shrink-0" />
            ) : toast.kind === 'success' ? (
              <CheckCircle2 size={17} className="shrink-0" />
            ) : (
              <Info size={17} className="shrink-0" />
            )}
            <span>{t(toast.key, toast.vars)}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
