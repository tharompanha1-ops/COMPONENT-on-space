import type { Vec3 } from '@/types'
import { NumberField } from './NumberField'

interface VectorInputProps {
  value: Vec3
  onChange: (v: Vec3) => void
  step?: number
  labels?: boolean
}

/** Three numeric fields for x, y, z components */
export function VectorInput({ value, onChange, step = 1, labels = true }: VectorInputProps) {
  const axisLabels = ['x', 'y', 'z']
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-2">
      {[0, 1, 2].map((i) => (
        <NumberField
          key={i}
          label={labels ? axisLabels[i] : undefined}
          value={value[i]}
          step={step}
          onChange={(n) => {
            const next: Vec3 = [...value] as Vec3
            next[i] = n
            onChange(next)
          }}
        />
      ))}
    </div>
  )
}
