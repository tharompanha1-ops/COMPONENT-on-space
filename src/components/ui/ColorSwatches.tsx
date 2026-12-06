import { Check } from 'lucide-react'
import { PALETTE } from '@/state/sceneStore'
import { cn } from '@/utils/cn'

interface ColorSwatchesProps {
  value: string
  onChange: (c: string) => void
  label?: string
}

export function ColorSwatches({ value, onChange, label }: ColorSwatchesProps) {
  return (
    <div role="radiogroup" aria-label={label ?? 'Color'} className="flex flex-wrap gap-2">
      {PALETTE.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={c === value}
          aria-label={c}
          onClick={() => onChange(c)}
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-full transition-transform active:scale-90',
            c === value ? 'ring-2 ring-offset-2 ring-[var(--accent-2)] ring-offset-[var(--bg)]' : 'ring-1 ring-white/20',
          )}
          style={{ background: c }}
        >
          {c === value && <Check size={16} className="text-white drop-shadow" />}
        </button>
      ))}
    </div>
  )
}
