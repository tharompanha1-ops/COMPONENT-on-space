import { useState } from 'react'
import {
  Box,
  CircleDot,
  Eraser,
  FolderOpen,
  Info,
  Layers,
  MousePointer2,
  Move,
  Pencil,
  Plus,
  Redo2,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Tag,
  Undo2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useScene, OBJECT_LIMITS } from '@/state/sceneStore'
import { useUi } from '@/state/uiStore'
import { useT } from '@/localization'
import { cn, haptic } from '@/utils/cn'
import type { Tool } from '@/types'

/** Drawing tools — each with its own accent color (set via data-tool in CSS) */
const TOOLS: Array<{ id: Tool; icon: LucideIcon; key: string }> = [
  { id: 'select', icon: MousePointer2, key: 'tools.select' },
  { id: 'point', icon: CircleDot, key: 'tools.point' },
  { id: 'vector', icon: Pencil, key: 'tools.vector' },
  { id: 'line', icon: SlidersHorizontal, key: 'tools.line' },
  { id: 'plane', icon: Layers, key: 'tools.plane' },
  { id: 'move', icon: Move, key: 'tools.move' },
  { id: 'erase', icon: Eraser, key: 'tools.erase' },
]

/** Compact icon tool button; color comes from data-tool → --tc */
export function ToolButton({ tool, icon: Icon, label, iconOnly = true }: { tool: Tool; icon: LucideIcon; label: string; iconOnly?: boolean }) {
  const current = useScene((s) => s.tool)
  const setTool = useScene((s) => s.setTool)
  const active = current === tool
  return (
    <button
      type="button"
      className={cn('tool-btn', iconOnly ? 'tool-icon' : 'tool-labeled')}
      data-tool={tool}
      data-active={active}
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={() => {
        setTool(tool)
        haptic()
      }}
    >
      <Icon size={17} strokeWidth={2.15} />
      {!iconOnly && <span className="w-full truncate">{label}</span>}
    </button>
  )
}

/** Left vertical tool rail — 7 labeled drawing tools + compact undo/redo/clear */
export function ToolRail() {
  const t = useT()
  const undo = useScene((s) => s.undo)
  const redo = useScene((s) => s.redo)
  const canUndo = useScene((s) => s.past.length > 0)
  const canRedo = useScene((s) => s.future.length > 0)
  const clearScene = useScene((s) => s.clearScene)
  const counts = useScene((s) => s.points.length + s.vectors.length + s.lines.length + s.planes.length)

  return (
    <div
      className="acrylic no-scrollbar pointer-events-auto flex max-h-full w-[64px] flex-col items-center gap-0.5 overflow-y-auto rounded-2xl p-1"
      style={{ boxShadow: 'var(--shadow-1)' }}
    >
      {TOOLS.map((tool) => (
        <ToolButton key={tool.id} tool={tool.id} icon={tool.icon} label={t(tool.key as never)} iconOnly={false} />
      ))}
      <div className="my-0.5 h-px w-8 shrink-0 bg-[var(--border)]" />
      <button type="button" className="tool-btn tool-icon shrink-0" aria-label={t('tools.undo')} disabled={!canUndo} onClick={undo} style={{ opacity: canUndo ? 1 : 0.3 }}>
        <Undo2 size={17} />
      </button>
      <button type="button" className="tool-btn tool-icon shrink-0" aria-label={t('tools.redo')} disabled={!canRedo} onClick={redo} style={{ opacity: canRedo ? 1 : 0.3 }}>
        <Redo2 size={17} />
      </button>
      <button
        type="button"
        className="tool-btn tool-icon shrink-0"
        aria-label={t('tools.clear')}
        disabled={counts === 0}
        style={{ opacity: counts > 0 ? 1 : 0.3 }}
        onClick={() => {
          if (window.confirm(t('tools.clearConfirm'))) clearScene()
        }}
      >
        <RotateCcw size={16} style={{ color: counts > 0 ? 'var(--bad)' : undefined }} />
      </button>
    </div>
  )
}

/** Lab menu bar under the navbar — labeled dropdown menus + toggles (student/teacher friendly) */
export function LabMenuBar({ onOpenObjects, onOpenInspector, onOpenScenes, showPanelButtons }: {
  onOpenObjects: () => void
  onOpenInspector: () => void
  onOpenScenes: () => void
  showPanelButtons: boolean
}) {
  const t = useT()
  const [addOpen, setAddOpen] = useState(false)
  const snap = useScene((s) => s.snap)
  const setSnap = useScene((s) => s.setSnap)
  const showLabels = useScene((s) => s.showLabels)
  const toggleLabels = useScene((s) => s.toggleLabels)
  const setSettingsOpen = useUi((s) => s.setSettingsOpen)
  const setAddSheet = useUi((s) => s.setAddSheet)
  const selectedId = useScene((s) => s.selectedId)

  return (
    <div className="flex items-center gap-1.5 px-2 py-1.5">
      {/* ---- SNAP toggle ---- */}
      <button
        type="button"
        className="menu-btn shrink-0"
        data-active={snap}
        style={{ ['--tc' as string]: 'var(--c-point)' }}
        aria-pressed={snap}
        onClick={() => {
          setSnap(!snap)
          haptic()
        }}
      >
        <CircleDot size={16} />
        <span>{t('lab.snap')}</span>
      </button>

      {/* ---- object labels toggle (show/hide name + coordinates) ---- */}
      <button
        type="button"
        className="menu-btn shrink-0"
        data-active={showLabels}
        style={{ ['--tc' as string]: 'var(--c-move)' }}
        aria-pressed={showLabels}
        onClick={() => {
          toggleLabels()
          haptic()
        }}
      >
        <Tag size={15} />
        <span>{t('lab.labels')}</span>
      </button>

      {/* ---- settings ---- */}
      <button type="button" className="menu-btn shrink-0" onClick={() => setSettingsOpen(true)}>
        <Settings size={16} />
        <span>{t('lab.settings')}</span>
      </button>

      {/* ---- add object: dropdown (point / vector / line / plane) ---- */}
      <div className="relative shrink-0">
        <button
          type="button"
          className="menu-btn"
          style={{ ['--tc' as string]: 'var(--c-vector)' }}
          data-open={addOpen}
          onClick={() => {
            setAddOpen((v) => !v)
            haptic()
          }}
        >
          <Plus size={16} />
          <span>{t('common.add')}</span>
        </button>
        {addOpen && (
          <div className="menu-pop absolute left-0 top-[calc(100%+6px)] z-40">
            {(
              [
                { kind: 'point', icon: CircleDot, c: 'var(--c-point)', hint: t('add.pointHint') },
                { kind: 'vector', icon: Pencil, c: 'var(--c-vector)', hint: t('add.vectorHint') },
                { kind: 'line', icon: SlidersHorizontal, c: 'var(--c-line)', hint: t('add.lineHint') },
                { kind: 'plane', icon: Layers, c: 'var(--c-plane)', hint: t('add.planeHint') },
              ] as const
            ).map((o) => (
              <button
                key={o.kind}
                type="button"
                className="menu-item w-full"
                onClick={() => {
                  setAddSheet(o.kind)
                  setAddOpen(false)
                  haptic()
                }}
              >
                <o.icon size={15} className="shrink-0" style={{ color: o.c }} />
                <span>
                  <span className="menu-item-title block">{t(`add.${o.kind}` as never)}</span>
                  <span className="menu-item-hint">{o.hint}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ---- panel buttons (phone / tablet — desktop has side panels) ---- */}
      {showPanelButtons && (
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {/* combined Objects + Inspect: nothing selected → open the list to pick;
              something selected → jump straight into its Inspector */}
          <button
            type="button"
            className="menu-btn"
            style={{ ['--tc' as string]: selectedId ? 'var(--c-lab)' : 'var(--c-point)' }}
            data-active={!!selectedId}
            onClick={() => {
              if (selectedId) onOpenInspector()
              else onOpenObjects()
              haptic()
            }}
          >
            <Box size={16} />
            <span>
              {selectedId ? t('tools.inspector') : t('tools.objectsLabel')}
            </span>
          </button>
          <button
            type="button"
            className="menu-btn"
            style={{ ['--tc' as string]: 'var(--c-practice)' }}
            onClick={() => {
              onOpenScenes()
              haptic()
            }}
          >
            <FolderOpen size={16} />
            <span>{t('tools.scenes')}</span>
          </button>
        </div>
      )}
    </div>
  )
}

export { TOOLS, OBJECT_LIMITS }
