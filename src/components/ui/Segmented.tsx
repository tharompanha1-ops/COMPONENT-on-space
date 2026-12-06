import { cn } from '@/utils/cn'

interface SegmentedProps<T extends string> {
  options: Array<{ value: T; label: string; icon?: React.ReactNode }>
  value: T
  onChange: (v: T) => void
  className?: string
  ariaLabel?: string
}

/** Segmented control (acrylic pill) */
export function Segmented<T extends string>({ options, value, onChange, className, ariaLabel }: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex max-w-full overflow-x-auto rounded-xl border border-[var(--border)] p-1 no-scrollbar',
        'bg-[var(--surface-3)]',
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              'flex min-w-fit items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-all',
              active
                ? 'bg-gradient-to-br from-accent to-accent2 text-white shadow-[0_4px_14px_rgba(59,130,246,0.35)]'
                : 'text-dim hover:text-ink',
            )}
          >
            {opt.icon}
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

interface ToggleProps {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
}

/** Acrylic switch */
export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex h-[26px] w-[46px] shrink-0 items-center rounded-full transition-colors duration-200',
        checked ? 'bg-gradient-to-r from-accent to-accent2' : 'bg-[var(--surface-3)] border border-[var(--border-strong)]',
      )}
    >
      <span
        className={cn(
          'inline-block h-[20px] w-[20px] transform rounded-full bg-white shadow transition-transform duration-200',
          checked ? 'translate-x-[23px]' : 'translate-x-[3px]',
        )}
      />
    </button>
  )
}
