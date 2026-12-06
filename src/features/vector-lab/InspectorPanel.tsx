import { useState } from 'react'
import { Copy, Crosshair, Eye, EyeOff, Trash2 } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/Button'
import { NumberField } from '@/components/ui/NumberField'
import { VectorInput } from '@/components/ui/VectorInput'
import { ColorSwatches } from '@/components/ui/ColorSwatches'
import { TeX } from '@/components/ui/TeX'
import { Toggle } from '@/components/ui/Segmented'
import { Divider } from '@/components/ui/Panel'
import { useScene } from '@/state/sceneStore'
import { useT } from '@/localization'
import { angleBetweenDeg, directionCosines, magnitude, normalize, sub } from '@/mathematics/vectorOperations'
import { lineDirection, lineEquationLatex, planeEquationLatex, resolveEnd, resolveLineEndpoints, resolveVectorEndpoints } from '@/mathematics/sceneMath'
import { fmt, fmtIjk, fmtVec } from '@/mathematics/vectorValidation'
import { haptic } from '@/utils/cn'
import type { EndRef, Vec3 } from '@/types'

/** Object Inspector — exact numeric editing for every object type */
export function InspectorPanel({ compact = false }: { compact?: boolean }) {
  const selectedId = useScene((s) => s.selectedId)
  const points = useScene((s) => s.points)
  const vectors = useScene((s) => s.vectors)
  const lines = useScene((s) => s.lines)
  const planes = useScene((s) => s.planes)
  const t = useT()

  const obj =
    points.find((p) => p.id === selectedId) ??
    vectors.find((p) => p.id === selectedId) ??
    lines.find((p) => p.id === selectedId) ??
    planes.find((p) => p.id === selectedId)

  if (!obj) {
    return (
      <div className={compact ? 'p-4 text-center' : 'flex h-full flex-col items-center justify-center gap-2 p-6 text-center'}>
        <div className="rounded-2xl border border-dashed border-[var(--border-strong)] px-6 py-5">
          <p className="font-khmer text-sm font-bold text-ink">{t('ins.noSelection')}</p>
          <p className="mt-1 text-xs leading-relaxed text-dim">{t('ins.noSelectionHint')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4">
      {obj.type === 'point' && <PointInspector id={obj.id} />}
      {obj.type === 'vector' && <VectorInspector id={obj.id} />}
      {obj.type === 'line' && <LineInspector id={obj.id} />}
      {obj.type === 'plane' && <PlaneInspector id={obj.id} />}
    </div>
  )
}

// ---------- shared bits ----------

function NameColorRow({
  name,
  onName,
  color,
  onColor,
  visible,
  onVisible,
  nameAria,
}: {
  name: string
  onName: (v: string) => void
  color: string
  onColor: (c: string) => void
  visible: boolean
  onVisible: (v: boolean) => void
  nameAria: string
}) {
  const t = useT()
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <input
          className="field !min-h-[40px] flex-1 font-bold"
          value={name}
          aria-label={nameAria}
          onChange={(e) => onName(e.target.value.slice(0, 24))}
        />
        <IconButton label={t('ins.visible')} onClick={() => onVisible(!visible)} active={visible}>
          {visible ? <Eye size={17} /> : <EyeOff size={17} />}
        </IconButton>
      </div>
      <ColorSwatches value={color} onChange={onColor} label={t('ins.color')} />
    </div>
  )
}

function DeleteRow({ onDelete, onDuplicate, onDupAria }: { onDelete: () => void; onDuplicate?: () => void; onDupAria?: string }) {
  const t = useT()
  return (
    <div className="flex gap-2 pt-1">
      {onDuplicate && (
        <Button size="sm" onClick={onDuplicate} className="flex-1" aria-label={onDupAria}>
          <Copy size={15} /> {t('ins.duplicate')}
        </Button>
      )}
      <Button size="sm" variant="danger" onClick={onDelete} className="flex-1">
        <Trash2 size={15} /> {t('ins.delete')}
      </Button>
    </div>
  )
}

function Readout({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
      <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">{label}</div>
      <div className="mt-1 text-sm font-semibold text-ink">{children}</div>
    </div>
  )
}

// ---------- point ----------

function PointInspector({ id }: { id: string }) {
  const t = useT()
  const point = useScene((s) => s.points.find((p) => p.id === id))
  const updatePoint = useScene((s) => s.updatePoint)
  const removeObject = useScene((s) => s.removeObject)
  const requestFocus = useScene((s) => s.requestFocus)

  if (!point) return null

  return (
    <div className="space-y-4">
      <NameColorRow
        name={point.name}
        onName={(v) => updatePoint(id, { name: v })}
        color={point.color}
        onColor={(c) => updatePoint(id, { color: c })}
        visible={point.visible}
        onVisible={(v) => updatePoint(id, { visible: v })}
        nameAria={t('ins.name')}
      />
      <div>
        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-dim">{t('ins.coords')}</div>
        <VectorInput value={point.position} onChange={(v) => updatePoint(id, { position: v })} />
      </div>
      <div className="flex gap-2">
        <Button size="sm" onClick={() => requestFocus(id)} className="flex-1">
          <Crosshair size={15} /> {t('tools.focus')}
        </Button>
        <Button
          size="sm"
          className="flex-1"
          onClick={() => {
            haptic()
            const pos: Vec3 = [point.position[0] + 1, point.position[1], point.position[2]]
            const s = useScene.getState()
            const snap = s.getSnapshot()
            try {
              const newId = s.addPoint(pos)
              useScene.setState({ past: [...useScene.getState().past.slice(-59), snap], future: [], selectedId: newId })
            } catch {
              /* limit */
            }
          }}
        >
          {t('ins.duplicate')}
        </Button>
      </div>
      <DeleteRow onDelete={() => removeObject(id)} />
    </div>
  )
}

// ---------- vector ----------

function EndRefEditor({
  value,
  onChange,
  label,
}: {
  value: EndRef
  onChange: (v: EndRef) => void
  label: string
}) {
  const t = useT()
  const points = useScene((s) => s.points)
  const [mode, setMode] = useState<'point' | 'abs'>(value.kind)

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] p-2.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-dim">{label}</span>
        <div className="flex overflow-hidden rounded-lg border border-[var(--border)]">
          <button
            type="button"
            className={`px-2 py-1 text-[11px] font-bold ${mode === 'point' ? 'bg-gradient-to-r from-accent to-accent2 text-white' : 'text-dim'}`}
            onClick={() => {
              setMode('point')
              if (points.length > 0) onChange({ kind: 'point', id: points[0].id })
            }}
          >
            {t('ins.existingPoints')}
          </button>
          <button
            type="button"
            className={`px-2 py-1 text-[11px] font-bold ${mode === 'abs' ? 'bg-gradient-to-r from-accent to-accent2 text-white' : 'text-dim'}`}
            onClick={() => {
              setMode('abs')
              onChange({ kind: 'abs', pos: value.kind === 'abs' ? value.pos : [0, 0, 0] })
            }}
          >
            {t('ins.coordinates')}
          </button>
        </div>
      </div>
      {mode === 'point' && value.kind === 'point' && (
        <select
          className="field !min-h-[38px] text-sm"
          value={value.id}
          onChange={(e) => onChange({ kind: 'point', id: e.target.value })}
        >
          {points.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} {fmtVec(p.position)}
            </option>
          ))}
        </select>
      )}
      {mode === 'abs' && value.kind === 'abs' && (
        <VectorInput value={value.pos} onChange={(v) => onChange({ kind: 'abs', pos: v })} />
      )}
    </div>
  )
}

function VectorInspector({ id }: { id: string }) {
  const t = useT()
  const vector = useScene((s) => s.vectors.find((p) => p.id === id))
  const points = useScene((s) => s.points)
  const updateVector = useScene((s) => s.updateVector)
  const removeObject = useScene((s) => s.removeObject)
  const requestFocus = useScene((s) => s.requestFocus)

  if (!vector) return null
  const { from, to } = resolveVectorEndpoints(vector, points)
  const comps: Vec3 = sub(to, from)
  const mag = magnitude(comps)
  const unit = normalize(comps)
  const cosines = directionCosines(comps)

  return (
    <div className="space-y-4">
      <NameColorRow
        name={vector.name}
        onName={(v) => updateVector(id, { name: v })}
        color={vector.color}
        onColor={(c) => updateVector(id, { color: c })}
        visible={vector.visible}
        onVisible={(v) => updateVector(id, { visible: v })}
        nameAria={t('ins.name')}
      />
      <EndRefEditor label={t('ins.from')} value={vector.from} onChange={(v) => updateVector(id, { from: v })} />
      <EndRefEditor label={t('ins.to')} value={vector.to} onChange={(v) => updateVector(id, { to: v })} />
      <Readout label={t('ins.components')}>
        <span className="font-mono">{fmtVec(comps)}</span>
      </Readout>
      <Readout label={t('ins.ijk')}>
        <span className="font-mono text-[13px]" style={{ direction: 'ltr' }}>
          {fmtIjk(comps)}
        </span>
      </Readout>
      <Readout label={t('ins.magnitude')}>{fmt(mag)}</Readout>
      {unit && <Readout label={t('ins.unitVector')}>{fmtVec(unit)}</Readout>}
      {cosines && (
        <Readout label={t('ins.angleAxes')}>
          α {fmt((Math.acos(Math.min(1, Math.max(-1, cosines[0]))) * 180) / Math.PI, 1)}° · β{' '}
          {fmt((Math.acos(Math.min(1, Math.max(-1, cosines[1]))) * 180) / Math.PI, 1)}° · γ{' '}
          {fmt((Math.acos(Math.min(1, Math.max(-1, cosines[2]))) * 180) / Math.PI, 1)}°
        </Readout>
      )}
      <div className="flex gap-2">
        <Button size="sm" onClick={() => requestFocus(id)} className="flex-1">
          <Crosshair size={15} /> {t('tools.focus')}
        </Button>
      </div>
      <DeleteRow onDelete={() => removeObject(id)} />
    </div>
  )
}

// ---------- line ----------

function LineInspector({ id }: { id: string }) {
  const t = useT()
  const line = useScene((s) => s.lines.find((p) => p.id === id))
  const points = useScene((s) => s.points)
  const updateLine = useScene((s) => s.updateLine)
  const removeObject = useScene((s) => s.removeObject)
  const requestFocus = useScene((s) => s.requestFocus)

  if (!line) return null
  const { from, to } = resolveLineEndpoints(line, points)
  const d = lineDirection(from, to)
  const dir = d ?? [0, 0, 0]

  return (
    <div className="space-y-4">
      <NameColorRow
        name={line.name}
        onName={(v) => updateLine(id, { name: v })}
        color={line.color}
        onColor={(c) => updateLine(id, { color: c })}
        visible={line.visible}
        onVisible={(v) => updateLine(id, { visible: v })}
        nameAria={t('ins.name')}
      />
      <EndRefEditor label={t('ins.throughPoints')} value={line.from} onChange={(v) => updateLine(id, { from: v })} />
      <EndRefEditor label={t('ins.to')} value={line.to} onChange={(v) => updateLine(id, { to: v })} />
      <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5">
        <span className="text-[12px] font-semibold text-ink">{t('ins.dashed')}</span>
        <Toggle checked={line.dashed} onChange={(v) => updateLine(id, { dashed: v })} label={t('ins.dashed')} />
      </div>
      {d && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
          <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">{t('ins.parametric')}</div>
          <TeX block>{lineEquationLatex(from, dir)}</TeX>
          <div className="mt-1 text-[11px] text-dim">
            {t('ins.directionVec')}: {fmtVec(d)}
          </div>
        </div>
      )}
      <div className="flex gap-2">
        <Button size="sm" onClick={() => requestFocus(id)} className="flex-1">
          <Crosshair size={15} /> {t('tools.focus')}
        </Button>
      </div>
      <DeleteRow onDelete={() => removeObject(id)} />
    </div>
  )
}

// ---------- plane ----------

function PlaneInspector({ id }: { id: string }) {
  const t = useT()
  const plane = useScene((s) => s.planes.find((p) => p.id === id))
  const points = useScene((s) => s.points)
  const updatePlane = useScene((s) => s.updatePlane)
  const removeObject = useScene((s) => s.removeObject)
  const requestFocus = useScene((s) => s.requestFocus)

  if (!plane) return null
  const anchor = resolveEnd(plane.point, points)
  const cosines = directionCosines(plane.normal)

  return (
    <div className="space-y-4">
      <NameColorRow
        name={plane.name}
        onName={(v) => updatePlane(id, { name: v })}
        color={plane.color}
        onColor={(c) => updatePlane(id, { color: c })}
        visible={plane.visible}
        onVisible={(v) => updatePlane(id, { visible: v })}
        nameAria={t('ins.name')}
      />
      <EndRefEditor label={t('ins.pointOnPlane')} value={plane.point} onChange={(v) => updatePlane(id, { point: v })} />
      <div>
        <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-dim">{t('ins.normal')}</div>
        <VectorInput
          value={plane.normal}
          step={0.1}
          onChange={(v) => {
            const m = magnitude(v)
            if (m > 1e-9) updatePlane(id, { normal: [v[0] / m, v[1] / m, v[2] / m] })
          }}
        />
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
        <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">{t('ins.equation')}</div>
        <TeX block>{planeEquationLatex(anchor, plane.normal)}</TeX>
      </div>
      {cosines && (
        <Readout label={t('ins.angleAxes')}>
          α {fmt((Math.acos(Math.min(1, Math.max(-1, cosines[0]))) * 180) / Math.PI, 1)}° · β{' '}
          {fmt((Math.acos(Math.min(1, Math.max(-1, cosines[1]))) * 180) / Math.PI, 1)}° · γ{' '}
          {fmt((Math.acos(Math.min(1, Math.max(-1, cosines[2]))) * 180) / Math.PI, 1)}°
        </Readout>
      )}
      <div className="flex gap-2">
        <Button size="sm" onClick={() => requestFocus(id)} className="flex-1">
          <Crosshair size={15} /> {t('tools.focus')}
        </Button>
      </div>
      <DeleteRow onDelete={() => removeObject(id)} />
    </div>
  )
}

export function useInspectorButtons() {
  const t = useT()
  const selectedId = useScene((s) => s.selectedId)
  const removeObject = useScene((s) => s.removeObject)
  return {
    selected: selectedId !== null,
    onDelete: () => selectedId && removeObject(selectedId),
    t,
  }
}

export { Divider }
