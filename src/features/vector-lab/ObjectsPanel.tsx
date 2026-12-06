import { Check, Eye, EyeOff, Trash2 } from 'lucide-react'
import { useScene } from '@/state/sceneStore'
import { useT } from '@/localization'
import { cn } from '@/utils/cn'
import { fmtVec } from '@/mathematics/vectorValidation'
import { resolveEnd, resolveLineEndpoints, resolveVectorEndpoints } from '@/mathematics/sceneMath'
import { magnitude, sub } from '@/mathematics/vectorOperations'

function Row({
  id,
  name,
  color,
  visible,
  sub: subText,
}: {
  id: string
  name: string
  color: string
  visible: boolean
  sub?: string
}) {
  const t = useT()
  const select = useScene((s) => s.select)
  const removeObject = useScene((s) => s.removeObject)
  const selectedId = useScene((s) => s.selectedId)
  const selected = selectedId === id

  const toggleVisible = (e: React.MouseEvent) => {
    e.stopPropagation()
    const st = useScene.getState()
    const p = st.points.find((q) => q.id === id)
    if (p) st.updatePoint(id, { visible: !p.visible })
    const v = st.vectors.find((q) => q.id === id)
    if (v) st.updateVector(id, { visible: !v.visible })
    const l = st.lines.find((q) => q.id === id)
    if (l) st.updateLine(id, { visible: !l.visible })
    const pl = st.planes.find((q) => q.id === id)
    if (pl) st.updatePlane(id, { visible: !pl.visible })
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => select(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') select(id)
      }}
      className={cn(
        'flex cursor-pointer items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-colors',
        selected
          ? 'border-[color-mix(in_srgb,var(--accent)_55%,transparent)] bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]'
          : 'border-[var(--border)] bg-[var(--surface-2)]',
        !visible && 'opacity-55',
      )}
    >
      {/* color dot with checkmark when selected */}
      <span
        className="relative flex h-7 w-7 shrink-0 items-center justify-center rounded-full"
        style={{ background: color, boxShadow: selected ? `0 0 0 2px ${color}66` : undefined }}
      >
        {selected && <Check size={14} strokeWidth={3} className="text-white" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-bold text-ink" style={{ direction: 'ltr' }}>
          {name}
        </div>
        {subText && <div className="truncate text-[10.5px] text-dim" style={{ direction: 'ltr' }}>{subText}</div>}
      </div>
      <button
        type="button"
        className="icon-btn btn-ghost !h-8 !w-8 !min-w-[32px]"
        aria-label={visible ? t('common.hide') : t('common.show')}
        onClick={toggleVisible}
      >
        {visible ? <Eye size={15} /> : <EyeOff size={15} />}
      </button>
      <button
        type="button"
        className="icon-btn btn-ghost !h-8 !w-8 !min-w-[32px] !text-[var(--bad)]"
        aria-label={t('common.delete')}
        onClick={(e) => {
          e.stopPropagation()
          removeObject(id)
        }}
      >
        <Trash2 size={15} />
      </button>
    </div>
  )
}

/** Scene object list with visibility toggles */
export function ObjectsPanel() {
  const t = useT()
  const points = useScene((s) => s.points)
  const vectors = useScene((s) => s.vectors)
  const lines = useScene((s) => s.lines)
  const planes = useScene((s) => s.planes)

  const empty = points.length === 0 && vectors.length === 0 && lines.length === 0 && planes.length === 0

  if (empty) {
    return <p className="p-4 text-center text-[13px] leading-relaxed text-dim">{t('obj.empty')}</p>
  }

  return (
    <div className="space-y-3 p-3">
      {points.length > 0 && (
        <section>
          <h4 className="mb-1 px-1 text-[10.5px] font-bold uppercase tracking-wider text-dim">
            {t('obj.points')} · {points.length}
          </h4>
          {points.map((p) => (
            <Row key={p.id} id={p.id} name={p.name} color={p.color} visible={p.visible} sub={fmtVec(p.position)} />
          ))}
        </section>
      )}
      {vectors.length > 0 && (
        <section>
          <h4 className="mb-1 px-1 text-[10.5px] font-bold uppercase tracking-wider text-dim">
            {t('obj.vectors')} · {vectors.length}
          </h4>
          {vectors.map((v) => {
            const { from, to } = resolveVectorEndpoints(v, points)
            const len = magnitude(sub(to, from))
            return (
              <Row key={v.id} id={v.id} name={v.name} color={v.color} visible={v.visible} sub={`|v| = ${Number(len.toFixed(2))}`} />
            )
          })}
        </section>
      )}
      {lines.length > 0 && (
        <section>
          <h4 className="mb-1 px-1 text-[10.5px] font-bold uppercase tracking-wider text-dim">
            {t('obj.lines')} · {lines.length}
          </h4>
          {lines.map((l) => {
            const { from, to } = resolveLineEndpoints(l, points)
            return (
              <Row key={l.id} id={l.id} name={l.name} color={l.color} visible={l.visible} sub={fmtVec(sub(to, from))} />
            )
          })}
        </section>
      )}
      {planes.length > 0 && (
        <section>
          <h4 className="mb-1 px-1 text-[10.5px] font-bold uppercase tracking-wider text-dim">
            {t('obj.planes')} · {planes.length}
          </h4>
          {planes.map((p) => {
            const anchor = resolveEnd(p.point, points)
            return (
              <Row key={p.id} id={p.id} name={p.name} color={p.color} visible={p.visible} sub={fmtVec(anchor)} />
            )
          })}
        </section>
      )}
    </div>
  )
}
