import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Shuffle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { VectorInput } from '@/components/ui/VectorInput'
import { NumberField } from '@/components/ui/NumberField'
import { Panel, SectionTitle } from '@/components/ui/Panel'
import { TeX } from '@/components/ui/TeX'
import { useT } from '@/localization'
import { add, cross, dot, magnitude, normalize, projection, sub } from '@/mathematics/vectorOperations'
import { linePointAt } from '@/mathematics/vectorOperations'
import { fmt, fmtVec } from '@/mathematics/vectorValidation'
import { VIZ_MODES, VIZ_PRESETS, type VizModeId } from './modes'
import { SimpleVecScene, VIZ_COLORS as C } from './SimpleVecScene'
import type { Vec3 } from '@/types'

/** Route: /visualize/:modeId */
export function ModePage() {
  const { modeId } = useParams<{ modeId: string }>()
  const t = useT()
  const meta = VIZ_MODES.find((m) => m.id === modeId)

  const presets = useMemo(() => VIZ_PRESETS[(modeId as VizModeId) ?? 'single'] ?? [], [modeId])
  const [pIdx, setPIdx] = useState(0)

  const initial = presets[0] ?? {}
  const [a, setA] = useState<Vec3>(initial.a ?? [3, 2, 4])
  const [b, setB] = useState<Vec3>(initial.b ?? [1, 2, -1])
  const [r0, setR0] = useState<Vec3>(initial.r0 ?? [1, 1, 1])
  const [d, setD] = useState<Vec3>(initial.d ?? [1, 2, 1])
  const [normal, setNormal] = useState<Vec3>(initial.normal ?? [1, 1, 1])
  const [tt, setTt] = useState<number>(initial.t ?? 1)

  const applyPreset = () => {
    const p = presets[(pIdx + 1) % presets.length]
    setPIdx((i) => i + 1)
    if (p.a) setA(p.a)
    if (p.b) setB(p.b)
    if (p.r0) setR0(p.r0)
    if (p.d) setD(p.d)
    if (p.normal) setNormal(p.normal)
    if (p.t !== undefined) setTt(p.t)
  }

  if (!meta) {
    return (
      <div className="mx-auto max-w-3xl">
        <p className="mt-10 text-center text-dim">{t('err.generic')}</p>
      </div>
    )
  }

  const needA = meta.inputs.includes('a')
  const needB = meta.inputs.includes('b')
  const needLine = meta.id === 'line3d'
  const needPlane = meta.id === 'plane3d'

  const scene = buildScene(meta.id, { a, b, r0, d, normal, t: tt }, t)
  const readouts = buildReadouts(meta.id, { a, b, r0, d, normal, t: tt })

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-3 flex items-center gap-2">
        <Link to="/visualize" className="btn btn-ghost !min-h-[36px] !px-2 text-[12.5px] font-bold">
          <ChevronLeft size={16} /> {t('viz.back')}
        </Link>
      </div>
      <SectionTitle title={t(meta.nameKey as never)} subtitle={t(meta.descKey as never)} />

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Panel className="overflow-hidden p-0">
            <div className="h-[400px] sm:h-[440px]">{scene}</div>
          </Panel>
        </div>
        <div className="space-y-4 lg:col-span-2">
          <Panel className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-khmer text-[14px] font-bold text-ink">{t('viz.inputs')}</h3>
              {presets.length > 1 && (
                <Button size="sm" variant="ghost" onClick={applyPreset}>
                  <Shuffle size={14} /> {t('viz.presets')}
                </Button>
              )}
            </div>
            <div className="space-y-3">
              {needA && (
                <div>
                  <div className="mb-1 text-[12px] font-bold text-dim">A</div>
                  <VectorInput value={a} onChange={setA} />
                </div>
              )}
              {needB && (
                <div>
                  <div className="mb-1 text-[12px] font-bold text-dim">B</div>
                  <VectorInput value={b} onChange={setB} />
                </div>
              )}
              {needLine && (
                <>
                  <div>
                    <div className="mb-1 text-[12px] font-bold text-dim">r₀</div>
                    <VectorInput value={r0} onChange={setR0} />
                  </div>
                  <div>
                    <div className="mb-1 text-[12px] font-bold text-dim">d</div>
                    <VectorInput value={d} onChange={setD} />
                  </div>
                  <div>
                    <div className="mb-1 text-[12px] font-bold text-dim">{t('viz.parameter')}</div>
                    <NumberField value={tt} onChange={setTt} step={0.25} min={-10} max={10} />
                  </div>
                </>
              )}
              {needPlane && (
                <>
                  <div>
                    <div className="mb-1 text-[12px] font-bold text-dim">r₀</div>
                    <VectorInput value={r0} onChange={setR0} />
                  </div>
                  <div>
                    <div className="mb-1 text-[12px] font-bold text-dim">{t('ins.normal')} n</div>
                    <VectorInput value={normal} step={0.5} onChange={setNormal} />
                  </div>
                </>
              )}
            </div>
          </Panel>

          <Panel className="p-4">
            <h3 className="mb-3 font-khmer text-[14px] font-bold text-ink">{t('viz.readouts')}</h3>
            <div className="space-y-2">{readouts}</div>
          </Panel>
        </div>
      </div>
    </div>
  )
}

// ---------------- scene builders ----------------

interface VizState {
  a: Vec3
  b: Vec3
  r0: Vec3
  d: Vec3
  normal: Vec3
  t: number
}

function safeProj(a: Vec3, b: Vec3): Vec3 {
  return projection(a, b) ?? [0, 0, 0]
}

function buildScene(mode: VizModeId, s: VizState, t: (k: never) => string) {
  void t
  const { a, b, r0, d, normal } = s
  const zero: Vec3 = [0, 0, 0]

  switch (mode) {
    case 'single': {
      const u = normalize(a)
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a', width: 0.07 },
            ...(u ? [{ from: zero, to: u, color: C.amber, label: 'â', width: 0.05 }] : []),
          ]}
          components={{ origin: zero, v: a }}
          points={[{ pos: a, color: C.cyan }]}
        />
      )
    }
    case 'addition': {
      const r = add(a, b)
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a' },
            { from: zero, to: b, color: C.violet, label: 'b' },
            { from: a, to: r, color: C.violet },
            { from: b, to: r, color: C.cyan },
            { from: zero, to: r, color: C.amber, label: 'a+b', width: 0.07 },
          ]}
          dashedSegs={[
            [a, r],
            [b, r],
          ]}
          points={[{ pos: r, color: C.amber }]}
        />
      )
    }
    case 'subtraction': {
      const r = sub(a, b)
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a' },
            { from: zero, to: b, color: C.violet, label: 'b' },
            { from: b, to: a, color: C.rose, label: 'a−b', width: 0.065 },
            { from: zero, to: r, color: C.rose, dashed: true },
          ]}
        />
      )
    }
    case 'dot': {
      const p = safeProj(a, b)
      const d0 = dot(a, b)
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a' },
            { from: zero, to: b, color: C.violet, label: 'b' },
          ]}
          quad={{ origin: zero, a, b: p, color: C.amber, opacity: 0.3 }}
          dashedSegs={[[a, p]]}
          labels={[{ pos: [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2, (p[2] + a[2]) / 2], text: `a·b = ${fmt(d0)}`, color: C.amber }]}
        />
      )
    }
    case 'cross': {
      const r = cross(a, b)
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a' },
            { from: zero, to: b, color: C.violet, label: 'b' },
            { from: zero, to: r, color: C.green, label: 'a×b', width: 0.07 },
          ]}
          quad={{ origin: zero, a, b, color: C.amber, opacity: 0.28 }}
          labels={[{ pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], text: `|a×b| = area`, color: C.amber }]}
        />
      )
    }
    case 'projection': {
      const p = safeProj(a, b)
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a' },
            { from: zero, to: b, color: C.violet, label: 'b' },
            { from: zero, to: p, color: C.amber, label: 'proj', width: 0.07 },
          ]}
          infiniteLine={{ through: zero, dir: b, color: C.violet }}
          dashedSegs={[[a, p]]}
          rightAngle={{ corner: p, da: [a[0] - p[0], a[1] - p[1], a[2] - p[2]], db: b }}
        />
      )
    }
    case 'angle': {
      return (
        <SimpleVecScene
          vectors={[
            { from: zero, to: a, color: C.cyan, label: 'a' },
            { from: zero, to: b, color: C.violet, label: 'b' },
          ]}
          arc={{ center: zero, a, b, radius: 1.5, color: C.amber }}
        />
      )
    }
    case 'components': {
      return (
        <SimpleVecScene
          vectors={[{ from: zero, to: a, color: C.cyan, label: 'a', width: 0.07 }]}
          components={{ origin: zero, v: a }}
          points={[{ pos: a, color: C.cyan }]}
        />
      )
    }
    case 'line3d': {
      const at = linePointAt(r0, d, s.t)
      return (
        <SimpleVecScene
          vectors={[
            { from: r0, to: linePointAt(r0, d, 1), color: C.violet, label: 'd' },
            { from: zero, to: at, color: C.amber, dashed: true },
          ]}
          infiniteLine={{ through: r0, dir: d, color: C.cyan }}
          points={[
            { pos: r0, color: C.cyan, label: 'r₀' },
            { pos: at, color: C.amber, label: `t=${fmt(s.t)}` },
          ]}
        />
      )
    }
    case 'plane3d': {
      const m = magnitude(normal)
      const u: Vec3 = m > 1e-9 ? [normal[0] / m, normal[1] / m, normal[2] / m] : [0, 0, 1]
      const d0 = dot(u, r0)
      return (
        <SimpleVecScene
          vectors={[
            { from: r0, to: add(r0, u), color: C.green, label: 'n', width: 0.055 },
            { from: zero, to: r0, color: C.cyan, dashed: true },
          ]}
          planeMesh={{ point: r0, normal: u, color: C.green }}
          points={[{ pos: r0, color: C.green, label: 'r₀' }]}
          labels={[{ pos: [r0[0], r0[1] + 1.6, r0[2]], text: `${fmt(u[0])}x + ${fmt(u[1])}y + ${fmt(u[2])}z = ${fmt(d0)}`, color: C.green }]}
        />
      )
    }
    default:
      return null
  }
}

// ---------------- readouts ----------------

function buildReadouts(mode: VizModeId, s: VizState): React.ReactNode[] {
  const { a, b, r0, d, normal } = s
  const out: React.ReactNode[] = []
  const zero: Vec3 = [0, 0, 0]
  const Card = ({ title, latex, text }: { title: string; latex?: string; text?: string }) => (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2">
      <div className="text-[10.5px] font-bold uppercase tracking-wider text-dim">{title}</div>
      {latex && <TeX block>{latex}</TeX>}
      {text && <div className="mt-1 text-sm font-semibold text-ink" style={{ direction: 'ltr' }}>{text}</div>}
    </div>
  )

  switch (mode) {
    case 'single': {
      const m = magnitude(a)
      const u = normalize(a)
      out.push(<Card key="m" title="|a|" latex={`|\\vec{a}| = \\sqrt{${fmt(a[0])}^2 + ${fmt(a[1])}^2 + ${fmt(a[2])}^2} = ${fmt(m)}`} />)
      out.push(<Card key="c" title="a" text={fmtVec(a)} />)
      if (u) out.push(<Card key="u" title="â = a/|a|" latex={`\\hat{a} = \\left(${fmt(u[0])},\\ ${fmt(u[1])},\\ ${fmt(u[2])}\\right)`} />)
      break
    }
    case 'addition': {
      const r = add(a, b)
      out.push(<Card key="f" title="a + b" latex={`\\vec{a}+\\vec{b} = \\left(${fmt(a[0])}{+}${fmt(b[0])},\\ ${fmt(a[1])}{+}${fmt(b[1])},\\ ${fmt(a[2])}{+}${fmt(b[2])}\\right) = ${fmtVec(r)}`} />)
      out.push(<Card key="m" title="|a+b|" text={String(fmt(magnitude(r)))} />)
      break
    }
    case 'subtraction': {
      const r = sub(a, b)
      out.push(<Card key="f" title="a − b" latex={`\\vec{a}-\\vec{b} = ${fmtVec(r)}`} />)
      out.push(<Card key="g" title="b − a" text={fmtVec(sub(b, a))} />)
      break
    }
    case 'dot': {
      const d0 = dot(a, b)
      const ang = angleDeg(a, b)
      out.push(<Card key="f" title="a · b" latex={`\\vec{a}\\cdot\\vec{b} = ${fmt(a[0])}\\cdot${fmt(b[0])} + ${fmt(a[1])}\\cdot${fmt(b[1])} + ${fmt(a[2])}\\cdot${fmt(b[2])} = ${fmt(d0)}`} />)
      out.push(<Card key="p" title="proj" text={`proj_b(a) = ${fmtVec(safeProj(a, b))}`} />)
      out.push(<Card key="a" title="θ" latex={ang !== null ? `\\theta = \\arccos\\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|} = ${fmt(ang)}^\\circ` : '—'} />)
      break
    }
    case 'cross': {
      const r = cross(a, b)
      out.push(<Card key="f" title="a × b" latex={`\\vec{a}\\times\\vec{b} = \\left(${fmt(r[0])},\\ ${fmt(r[1])},\\ ${fmt(r[2])}\\right)`} />)
      out.push(<Card key="m" title="|a × b| (area)" text={String(fmt(magnitude(r)))} />)
      out.push(<Card key="chk" title="a·(a×b) = 0" text={fmtVec([dot(a, r), 0, 0])} />)
      break
    }
    case 'projection': {
      const p = safeProj(a, b)
      out.push(<Card key="f" title="proj" latex={`\\mathrm{proj}_{\\vec{b}}(\\vec{a}) = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{b}|^2}\\,\\vec{b} = ${fmtVec(p)}`} />)
      break
    }
    case 'angle': {
      const ang = angleDeg(a, b)
      const d0 = magnitude(a) * magnitude(b) > 0 ? dot(a, b) / (magnitude(a) * magnitude(b)) : null
      out.push(<Card key="f" title="cos θ" latex={d0 !== null ? `\\cos\\theta = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}|\\,|\\vec{b}|} = ${fmt(d0, 4)}` : '—'} />)
      out.push(<Card key="a" title="θ" text={ang !== null ? `${fmt(ang)}°` : '—'} />)
      break
    }
    case 'components': {
      out.push(<Card key="x" title="aₓ" text={fmt(a[0])} />)
      out.push(<Card key="y" title="a_y" text={fmt(a[1])} />)
      out.push(<Card key="z" title="a_z" text={fmt(a[2])} />)
      out.push(<Card key="m" title="|a|" latex={`|\\vec{a}| = ${fmt(magnitude(a))}`} />)
      break
    }
    case 'line3d': {
      const at = linePointAt(r0, d, s.t)
      out.push(
        <Card
          key="f"
          title="r(t) = r₀ + t·d"
          latex={`\\vec{r}(${fmt(s.t)}) = \\left(${fmt(r0[0])},\\ ${fmt(r0[1])},\\ ${fmt(r0[2])}\\right) + ${fmt(s.t)}\\cdot\\left(${fmt(d[0])},\\ ${fmt(d[1])},\\ ${fmt(d[2])}\\right) = ${fmtVec(at)}`}
        />,
      )
      break
    }
    case 'plane3d': {
      const m = magnitude(normal)
      const u: Vec3 = m > 1e-9 ? [normal[0] / m, normal[1] / m, normal[2] / m] : [0, 0, 1]
      const d0 = dot(u, r0)
      out.push(
        <Card
          key="f"
          title="n·r = d"
          latex={`\\left(${fmt(u[0])}\\right)x + \\left(${fmt(u[1])}\\right)y + \\left(${fmt(u[2])}\\right)z = ${fmt(d0)}`}
        />,
      )
      out.push(<Card key="chk" title="n·r₀ = d" text={fmt(dot(u, r0))} />)
      break
    }
  }
  return out
}

function angleDeg(a: Vec3, b: Vec3): number | null {
  const m1 = magnitude(a)
  const m2 = magnitude(b)
  if (m1 < 1e-12 || m2 < 1e-12) return null
  const c = dot(a, b) / (m1 * m2)
  return (Math.acos(Math.min(1, Math.max(-1, c))) * 180) / Math.PI
}
