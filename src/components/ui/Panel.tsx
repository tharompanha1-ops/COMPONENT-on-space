import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface PanelProps {
  children: ReactNode
  className?: string
  sheen?: boolean
}

/** Frosted acrylic surface */
export function Panel({ children, className, sheen = false }: PanelProps) {
  return <div className={cn('acrylic rounded-2xl', sheen && 'acrylic-sheen', className)}>{children}</div>
}

export function SectionTitle({
  title,
  subtitle,
  icon,
  className,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('mb-3 flex items-start gap-3', className)}>
      {icon && (
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent2 text-white">
          {icon}
        </div>
      )}
      <div>
        <h2 className="font-display text-lg font-bold leading-snug text-ink">{title}</h2>
        {subtitle && <p className="mt-0.5 text-[13px] leading-relaxed text-dim">{subtitle}</p>}
      </div>
    </div>
  )
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn('my-3 h-px w-full', 'bg-[var(--border)]')} />
}
