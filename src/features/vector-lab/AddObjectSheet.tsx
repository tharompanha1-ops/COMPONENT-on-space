import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { VectorInput } from '@/components/ui/VectorInput'
import { Segmented } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { useScene } from '@/state/sceneStore'
import { useUi, type AddSheetKind } from '@/state/uiStore'
import { useT } from '@/localization'
import { magnitude, sub } from '@/mathematics/vectorOperations'
import { toastError } from '@/state/toastStore'
import type { Vec3 } from '@/types'

const ORIGIN: Vec3 = [0, 0, 0]

/** Numeric creation sheet: points, vectors, lines and planes by exact coordinates */
export function AddObjectSheet() {
  const t = useT()
  const kind = useUi((s) => s.addSheet)
  const setAddSheet = useUi((s) => s.setAddSheet)

  const [p, setP] = useState<Vec3>([1, 1, 1])
  const [a, setA] = useState<Vec3>([0, 0, 0])
  const [b, setB] = useState<Vec3>([3, 2, 1])
  const [c, setC] = useState<Vec3>([0, 3, 0])
  const [name, setName] = useState('')

  const close = () => setAddSheet(null)

  const titles: Record<Exclude<AddSheetKind, null>, string> = {
    point: t('add.pointTitle'),
    vector: t('add.vectorTitle'),
    'vector-origin': t('add.vectorTitle'),
    line: t('add.lineTitle'),
    plane: t('add.planeTitle'),
  }

  const create = () => {
    const st = useScene.getState()
    try {
      if (kind === 'point') {
        const snap = st.getSnapshot()
        const id = st.addPoint(p, name || undefined)
        useScene.setState({ past: [...useScene.getState().past.slice(-59), snap], future: [], selectedId: id })
      } else if (kind === 'vector' || kind === 'vector-origin') {
        const from: Vec3 = kind === 'vector-origin' ? ORIGIN : a
        const comps = sub(b, from)
        if (magnitude(comps) < 1e-9) {
          toastError('err.zeroVector')
          return
        }
        const snap = st.getSnapshot()
        const id = st.addVector({ kind: 'abs', pos: from }, { kind: 'abs', pos: b }, name ? { name } : undefined)
        useScene.setState({ past: [...useScene.getState().past.slice(-59), snap], future: [], selectedId: id })
      } else if (kind === 'line') {
        if (magnitude(sub(b, a)) < 1e-9) {
          toastError('err.samePoint')
          return
        }
        const snap = st.getSnapshot()
        const id = st.addLine({ kind: 'abs', pos: a }, { kind: 'abs', pos: b })
        useScene.setState({ past: [...useScene.getState().past.slice(-59), snap], future: [], selectedId: id })
      } else if (kind === 'plane') {
        const snap = st.getSnapshot()
        const id = st.addPlaneFromPoints({ kind: 'abs', pos: a }, { kind: 'abs', pos: b }, { kind: 'abs', pos: c })
        if (!id) {
          toastError('err.collinear')
          return
        }
        useScene.setState({ past: [...useScene.getState().past.slice(-59), snap], future: [], selectedId: id })
      }
      close()
    } catch (err) {
      const msg = err instanceof Error ? err.message : ''
      if (msg.startsWith('limit:')) toastError('err.limit', { n: Number(msg.split(':')[1]) })
      else toastError('err.generic')
    }
  }

  const isVector = kind === 'vector' || kind === 'vector-origin'

  return (
    <Sheet open={kind !== null} onClose={close} title={kind ? titles[kind] : ''}>
      <div className="space-y-4">
        {kind && kind !== 'point' && (
          <Segmented
            value={kind}
            onChange={(v) => setAddSheet(v as AddSheetKind)}
            options={[
              { value: 'point', label: t('tools.addPoint') },
              { value: 'vector', label: t('tools.addVector') },
              { value: 'line', label: t('tools.addLine') },
              { value: 'plane', label: t('tools.addPlane') },
            ]}
          />
        )}

        {kind === 'point' && (
          <div>
            <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('ins.coords')}</h4>
            <VectorInput value={p} onChange={setP} />
          </div>
        )}

        {isVector && kind !== 'vector-origin' && (
          <>
            <div>
              <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.startCoord')}</h4>
              <VectorInput value={a} onChange={setA} />
            </div>
            <div>
              <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.endCoord')}</h4>
              <VectorInput value={b} onChange={setB} />
            </div>
            <p className="rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2 text-[12px] font-semibold text-dim" style={{ direction: 'ltr' }}>
              AB = B − A = ({sub(b, a).map((x) => Number(x.toFixed(2))).join(', ')}) · |AB| = {Number(magnitude(sub(b, a)).toFixed(2))}
            </p>
          </>
        )}

        {kind === 'vector-origin' && (
          <>
            <div>
              <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.endCoord')}</h4>
              <VectorInput value={b} onChange={setB} />
            </div>
            <p className="text-[12px] text-dim">{t('add.fromOrigin')}</p>
          </>
        )}

        {kind === 'line' && null}

        {kind === 'plane' && (
          <>
            <div>
              <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.point1')}</h4>
              <VectorInput value={a} onChange={setA} />
            </div>
            <div>
              <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.point2')}</h4>
              <VectorInput value={b} onChange={setB} />
            </div>
            <div>
              <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.point3')}</h4>
              <VectorInput value={c} onChange={setC} />
            </div>
            <p className="text-[11.5px] text-dim">{t('add.normalHint')}</p>
          </>
        )}

        {kind === 'point' && (
          <div>
            <h4 className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-dim">{t('add.nameOptional')}</h4>
            <input className="field" value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder={t('add.nameOptional')} />
          </div>
        )}

        <Button variant="primary" className="w-full" onClick={create}>
          {t('add.create')}
        </Button>
      </div>
    </Sheet>
  )
}
