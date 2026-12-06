import { Loader2 } from 'lucide-react'

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-dim" role="status" aria-live="polite">
      <Loader2 size={20} className="animate-spin" />
      {label && <span className="text-[13px] font-semibold">{label}</span>}
    </div>
  )
}
