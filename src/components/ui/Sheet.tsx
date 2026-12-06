import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'

interface SheetProps {
  open: boolean
  onClose: () => void
  title?: string
  children: ReactNode
  side?: 'bottom' | 'center'
  maxHeight?: string
}

/**
 * Acrylic bottom sheet on mobile / centered dialog option.
 * Drag-to-dismiss on mobile, Escape to close.
 */
export function Sheet({ open, onClose, title, children, side = 'bottom', maxHeight }: SheetProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            drag={side === 'bottom' ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 700) onClose()
            }}
            className={cn(
              'acrylic-2 acrylic-sheen relative z-10 w-full max-w-lg rounded-t-3xl p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]',
              side === 'bottom' ? 'self-end rounded-b-none' : 'my-auto rounded-3xl',
            )}
            style={{ maxHeight: maxHeight ?? '86dvh' }}
            initial={side === 'bottom' ? { y: '100%' } : { scale: 0.94, opacity: 0 }}
            animate={side === 'bottom' ? { y: 0 } : { scale: 1, opacity: 1 }}
            exit={side === 'bottom' ? { y: '100%' } : { scale: 0.94, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
          >
            {side === 'bottom' && (
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[var(--border-strong)]" aria-hidden />
            )}
            {title && (
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="font-khmer text-[17px] font-bold text-ink">{title}</h3>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close"
                  className="icon-btn btn-ghost !h-9 !w-9 !min-w-[36px]"
                >
                  <X size={18} />
                </button>
              </div>
            )}
            <div className="max-h-[calc(86dvh-80px)] overflow-y-auto overscroll-contain">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
