import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PanelRightClose } from 'lucide-react'
import { SceneCanvas } from '@/components/three/SceneCanvas'
import { AxisFrameTracker } from '@/components/three/AxisFrameTracker'
import { SceneObjects } from '@/components/three/SceneObjects'
import { GhostPreview, PendingMarkers } from '@/components/three/GhostPreview'
import { CameraRig } from '@/components/three/CameraRig'
import { LabMenuBar, ToolRail } from './Toolbar'
import { CanvasTools } from './CanvasTools'
import { AxisFrameHud } from './AxisFrameHud'
import { InspectorPanel } from './InspectorPanel'
import { ObjectsPanel } from './ObjectsPanel'
import { AddObjectSheet } from './AddObjectSheet'
import { ScenesDialog } from './ScenesDialog'
import { SettingsSheet } from './SettingsSheet'
import { useScene } from '@/state/sceneStore'
import { useUi } from '@/state/uiStore'
import { useT } from '@/localization'
import { haptic } from '@/utils/cn'

/**
 * Full-screen 3D workspace shared by /lab and /studio.
 * One consistent layout everywhere: labeled tool rail (left), menu bar (top),
 * side panels (desktop ≥1024px) or labeled bar buttons + sheets (smaller).
 */
export function Workspace({ variant }: { variant: 'lab' | 'studio' }) {
  const t = useT()
  const gridExtent = useScene((s) => s.gridExtent)
  const pending = useScene((s) => s.pending)
  const objectsOpen = useUi((s) => s.objectsOpen)
  const setObjectsOpen = useUi((s) => s.setObjectsOpen)
  const padOpen = useUi((s) => s.padOpen)
  const inspectorOpen = useUi((s) => s.inspectorOpen)
  const setInspectorOpen = useUi((s) => s.setInspectorOpen)
  const setScenesOpen = useUi((s) => s.setScenesOpen)
  const selectedId = useScene((s) => s.selectedId)

  // panel buttons live in the menu bar on every screen size (side panels removed)
  const showPanelBtns = true

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return
      const st = useScene.getState()
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) st.redo()
        else st.undo()
        return
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault()
        st.redo()
        return
      }
      if (e.key === 'Escape') {
        st.setTool('select')
        useUi.getState().closeAllSheets()
        return
      }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (st.selectedId) {
          e.preventDefault()
          st.removeObject(st.selectedId)
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // note: the inspector opens explicitly via the Inspector button —
  // auto-opening after every tap would interrupt drawing on mobile.

  const pendingHint = (() => {
    if (!pending) return null
    if (pending.kind === 'two') return pending.tool === 'vector' ? t('pending.pickEnd') : t('pending.pickEnd')
    return pending.picks.length === 0
      ? t('pending.pickPlane1')
      : pending.picks.length === 1
        ? t('pending.pickPlane2')
        : t('pending.pickPlane3')
  })()

  const tool = useScene((s) => s.tool)
  const startHint =
    tool === 'vector' || tool === 'line' ? t('pending.pickStart') : tool === 'plane' ? t('pending.pickPlane1') : null

  return (
    <div className="relative h-full w-full overflow-hidden">
      <SceneCanvas extent={gridExtent}>
        <SceneObjects />
        <GhostPreview />
        <PendingMarkers />
        <CameraRig extent={gridExtent} />
        <AxisFrameTracker />
      </SceneCanvas>
      <AxisFrameHud />

      {/* labeled menu bar — floating rounded acrylic bar under the navbar (hidden in controller fly mode) */}
      {!padOpen && (
        <div className="bar-float pointer-events-auto absolute inset-x-2 top-1.5 z-30">
          <LabMenuBar
            showPanelButtons={showPanelBtns}
            onOpenObjects={() => setObjectsOpen(true)}
            onOpenInspector={() => setInspectorOpen(true)}
            onOpenScenes={() => setScenesOpen(true)}
          />
        </div>
      )}

      {/* pending / start hint — under the menu bar (pill sits at the bottom) */}
      <div className="pointer-events-none absolute inset-x-0 top-[64px] z-20 flex justify-center px-3">
        <AnimatePresence>
          {(pendingHint || startHint) && (
            <motion.div
              key={pendingHint ?? startHint}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="acrylic-2 flex items-center gap-2 rounded-full px-4 py-1.5 text-[12.5px] font-bold text-[var(--accent-2)]"
            >
              <span className="pulse-dot h-2 w-2 rounded-full bg-[var(--accent-2)]" />
              {pendingHint ?? startHint}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* tool rail — a bit lower under the floating menu bar; hidden in controller fly mode */}
      {!padOpen && (
        <div className="pointer-events-none absolute bottom-2 left-2 top-[78px] z-20 flex items-start sm:left-3">
          <ToolRail />
        </div>
      )}

      {/* bottom-center: live coordinate readout + zoom / reset / screenshot */}
      <CanvasTools />

      <AddObjectSheet />
      <ScenesDialog />
      <SettingsSheet />

      {/* combined sheet: object list on top, inspector for the selection below */}
      <MobileSheet
        open={objectsOpen || inspectorOpen}
        onClose={() => {
          setObjectsOpen(false)
          setInspectorOpen(false)
        }}
        title={`${t('tools.objects')} · ${t('tools.inspector')}`}
      >
        <div className="space-y-3">
          <div className="max-h-[38dvh] overflow-y-auto rounded-xl">
            <ObjectsPanel />
          </div>
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] p-0.5">
            <InspectorPanel compact />
          </div>
        </div>
      </MobileSheet>

    </div>
  )
}

function MobileSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 110 || info.velocity.y > 700) onClose()
            }}
            className="acrylic-2 acrylic-sheen relative z-10 w-full max-w-lg self-end rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]"
            style={{ maxHeight: '78dvh' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 340 }}
          >
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-[var(--border-strong)]" aria-hidden />
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-khmer text-[16px] font-bold text-ink">{title}</h3>
              <button type="button" className="icon-btn btn-ghost !h-9 !w-9 !min-w-[36px]" onClick={onClose} aria-label="Close">
                <PanelRightClose size={17} />
              </button>
            </div>
            <div className="max-h-[calc(78dvh-72px)] overflow-y-auto overscroll-contain rounded-xl">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
