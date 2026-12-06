import { Segmented, Toggle } from '@/components/ui/Segmented'
import { Sheet } from '@/components/ui/Sheet'
import { useScene } from '@/state/sceneStore'
import { useUi } from '@/state/uiStore'
import { useT } from '@/localization'

/** Workspace settings: construction plane, snapping, grid planes, labels */
export function SettingsSheet() {
  const t = useT()
  const open = useUi((s) => s.settingsOpen)
  const setOpen = useUi((s) => s.setSettingsOpen)
  const plane = useScene((s) => s.plane)
  const setPlane = useScene((s) => s.setPlane)
  const snap = useScene((s) => s.snap)
  const setSnap = useScene((s) => s.setSnap)
  const snapStep = useScene((s) => s.snapStep)
  const setSnapStep = useScene((s) => s.setSnapStep)
  const gridExtent = useScene((s) => s.gridExtent)
  const setGridExtent = useScene((s) => s.setGridExtent)
  const showLabels = useScene((s) => s.showLabels)
  const toggleLabels = useScene((s) => s.toggleLabels)
  const gridXZ = useScene((s) => s.gridXZ)
  const gridXY = useScene((s) => s.gridXY)
  const gridYZ = useScene((s) => s.gridYZ)
  const toggleGridPlane = useScene((s) => s.toggleGridPlane)

  return (
    <Sheet open={open} onClose={() => setOpen(false)} title={t('tools.planeTitle')}>
      <div className="space-y-5">
        <div>
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">{t('tools.planeTitle')}</h4>
          <Segmented
            ariaLabel={t('tools.planeTitle')}
            value={plane}
            onChange={setPlane}
            options={[
              { value: 'xy', label: t('tools.planeXY') },
              { value: 'xz', label: t('tools.planeXZ') },
              { value: 'yz', label: t('tools.planeYZ') },
            ]}
          />
          <p className="mt-1.5 text-[11.5px] leading-relaxed text-dim">{t('tools.hintDrag')}</p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5">
          <span className="text-[13px] font-semibold text-ink">{t('tools.snap')}</span>
          <Toggle checked={snap} onChange={setSnap} label={t('tools.snap')} />
        </div>
        {snap && (
          <Segmented
            ariaLabel={t('tools.snapStep')}
            value={String(snapStep)}
            onChange={(v) => setSnapStep(Number(v))}
            options={[
              { value: '0.5', label: '0.5' },
              { value: '1', label: '1' },
              { value: '2', label: '2' },
            ]}
          />
        )}

        <div>
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">{t('tools.grid')}</h4>
          <div className="space-y-2">
            {(['xz', 'xy', 'yz'] as const).map((p) => {
              const checked = p === 'xz' ? gridXZ : p === 'xy' ? gridXY : gridYZ
              const key = p === 'xz' ? 'tools.gridXZ' : p === 'xy' ? 'tools.gridXY' : 'tools.gridYZ'
              return (
                <div key={p} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5">
                  <span className="text-[13px] font-semibold text-ink">{t(key as never)}</span>
                  <Toggle checked={checked} onChange={() => toggleGridPlane(p)} label={t(key as never)} />
                </div>
              )
            })}
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">{t('common.show')}</h4>
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-3)] px-3 py-2.5">
            <span className="text-[13px] font-semibold text-ink">{t('tools.labels')}</span>
            <Toggle checked={showLabels} onChange={toggleLabels} label={t('tools.labels')} />
          </div>
        </div>

        <div>
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">± {t('common.units')}</h4>
          <Segmented
            ariaLabel="Grid extent"
            value={String(gridExtent)}
            onChange={(v) => setGridExtent(Number(v))}
            options={[
              { value: '10', label: '±10' },
              { value: '20', label: '±20' },
              { value: '30', label: '±30' },
            ]}
          />
        </div>
      </div>
    </Sheet>
  )
}
