import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/utils/cn'

interface NumberFieldProps {
  label?: string
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  max?: number
  className?: string
  ariaLabel?: string
}

/** Numeric field with ± steppers — touch friendly, commits on blur/Enter */
export function NumberField({
  label,
  value,
  onChange,
  step = 1,
  min = -1000,
  max = 1000,
  className,
  ariaLabel,
}: NumberFieldProps) {
  const [text, setText] = useState<string>(fmtLocal(value))
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    if (!focused) setText(fmtLocal(value))
  }, [value, focused])

  const commit = () => {
    const n = Number(text.replace(',', '.'))
    if (Number.isFinite(n)) {
      const clamped = Math.min(max, Math.max(min, n))
      onChange(clamped)
      setText(fmtLocal(clamped))
    } else {
      setText(fmtLocal(value))
    }
  }

  const bump = (dir: 1 | -1) => {
    const next = Math.min(max, Math.max(min, Number((value + dir * step).toFixed(6))))
    onChange(next)
  }

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <button
        type="button"
        aria-label={label ? `− ${label}` : 'decrease'}
        onClick={() => bump(-1)}
        className="icon-btn btn-acrylic !h-9 !w-9 !min-w-[36px] !rounded-lg"
      >
        <Minus size={15} />
      </button>
      <input
        className="field !min-h-[38px] text-center font-semibold tabular-nums"
        style={{ width: '72px', minWidth: 0 }}
        inputMode="decimal"
        value={text}
        aria-label={ariaLabel ?? label}
        onFocus={() => setFocused(true)}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          setFocused(false)
          commit()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
        }}
      />
      <button
        type="button"
        aria-label={label ? `+ ${label}` : 'increase'}
        onClick={() => bump(1)}
        className="icon-btn btn-acrylic !h-9 !w-9 !min-w-[36px] !rounded-lg"
      >
        <Plus size={15} />
      </button>
      {label && <span className="ml-1 w-4 text-xs font-bold text-dim">{label}</span>}
    </div>
  )
}

function fmtLocal(v: number): string {
  if (!Number.isFinite(v)) return '0'
  const s = String(Number(v.toFixed(4)))
  return s
}
