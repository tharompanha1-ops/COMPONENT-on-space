import { useMemo, useRef, useState } from 'react'
import { Download, FileJson, Save, Trash2, Upload } from 'lucide-react'
import { Button, IconButton } from '@/components/ui/Button'
import { Sheet } from '@/components/ui/Sheet'
import { useScene } from '@/state/sceneStore'
import { useScenes } from '@/state/scenesStore'
import { useUi } from '@/state/uiStore'
import { useT } from '@/localization'
import { toastError, toastSuccess } from '@/state/toastStore'
import { countObjects, downloadJson, makeExport, validateImported } from '@/utils/sceneIO'

/** Scene management: save / load / rename / duplicate / export / import */
export function ScenesDialog() {
  const t = useT()
  const open = useUi((s) => s.scenesOpen)
  const setOpen = useUi((s) => s.setScenesOpen)
  const scenes = useScenes((s) => s.scenes)
  const upsert = useScenes((s) => s.upsert)
  const removeScene = useScenes((s) => s.remove)
  const renameScene = useScenes((s) => s.rename)
  const loadSnapshot = useScene((s) => s.loadSnapshot)
  const getSnapshot = useScene((s) => s.getSnapshot)

  const [name, setName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const list = useMemo(() => Object.values(scenes).sort((a, b) => b.savedAt.localeCompare(a.savedAt)), [scenes])

  const saveCurrent = () => {
    const n = name.trim()
    if (!n) return
    const snapshot = getSnapshot()
    upsert({ name: n, savedAt: new Date().toISOString(), snapshot })
    toastSuccess('sc.saved', { name: n })
    setName('')
  }

  const doExport = (sceneName: string, snapshot = getSnapshot()) => {
    downloadJson(`vector3d-lab-${sceneName.replace(/\s+/g, '-').toLowerCase()}.json`, makeExport(sceneName, snapshot))
    toastSuccess('sc.exported')
  }

  const doImport = (file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const raw = JSON.parse(String(reader.result))
        const result = validateImported(raw)
        if (!result.ok || !result.scene) {
          toastError('sc.invalid')
          return
        }
        loadSnapshot(result.scene.objects)
        toastSuccess('sc.imported', { name: result.scene.name })
        setOpen(false)
      } catch {
        toastError('sc.invalid')
      }
    }
    reader.readAsText(file)
  }

  return (
    <Sheet open={open} onClose={() => setOpen(false)} title={t('sc.title')}>
      <div className="space-y-4">
        {/* save current */}
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-3)] p-3">
          <h4 className="mb-2 text-[12px] font-bold uppercase tracking-wider text-dim">{t('sc.saveCurrent')}</h4>
          <div className="flex gap-2">
            <input
              className="field !min-h-[42px] flex-1"
              value={name}
              placeholder={t('sc.namePlaceholder')}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') saveCurrent()
              }}
            />
            <Button variant="primary" onClick={saveCurrent} disabled={!name.trim()}>
              <Save size={16} /> {t('common.save')}
            </Button>
          </div>
          <div className="mt-2 flex gap-2">
            <Button size="sm" className="flex-1" onClick={() => doExport(name.trim() || 'scene')}>
              <Download size={15} /> {t('sc.export')}
            </Button>
            <Button size="sm" className="flex-1" onClick={() => fileRef.current?.click()}>
              <Upload size={15} /> {t('sc.import')}
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) doImport(f)
                e.target.value = ''
              }}
            />
          </div>
        </div>

        {/* saved list */}
        {list.length === 0 ? (
          <p className="py-6 text-center text-[13px] text-dim">{t('sc.empty')}</p>
        ) : (
          <div className="space-y-2">
            {list.map((sc) => (
              <div key={sc.name} className="rounded-2xl border border-[var(--border)] bg-[var(--surface-3)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <input
                      className="w-full max-w-[200px] truncate bg-transparent text-[14px] font-bold text-ink outline-none"
                      value={sc.name}
                      aria-label={t('common.rename')}
                      onChange={(e) => renameScene(sc.name, e.target.value.slice(0, 40))}
                    />
                    <div className="text-[11px] text-dim">
                      {t('sc.objectsIn', { n: countObjects(sc.snapshot) })} ·{' '}
                      {t('sc.savedAt', { date: new Date(sc.savedAt).toLocaleString() })}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <IconButton
                      label={t('sc.load')}
                      onClick={() => {
                        if (window.confirm(t('sc.loadConfirm', { name: sc.name }))) {
                          loadSnapshot(sc.snapshot)
                          setOpen(false)
                        }
                      }}
                    >
                      <FileJson size={17} />
                    </IconButton>
                    <IconButton label={t('sc.export')} onClick={() => doExport(sc.name, sc.snapshot)}>
                      <Download size={17} />
                    </IconButton>
                    <IconButton
                      label={t('common.delete')}
                      className="!text-[var(--bad)]"
                      onClick={() => {
                        if (window.confirm(t('sc.deleteConfirm', { name: sc.name }))) removeScene(sc.name)
                      }}
                    >
                      <Trash2 size={17} />
                    </IconButton>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Sheet>
  )
}
