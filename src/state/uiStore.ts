import { create } from 'zustand'

export type AddSheetKind = 'point' | 'vector' | 'vector-origin' | 'line' | 'plane' | null

/** persisted controller visibility (default ON — easy to see) */
function readPadOpen(): boolean {
  try {
    const v = localStorage.getItem('v3l.pad')
    return v === null ? true : v === '1'
  } catch {
    return true
  }
}

interface UiState {
  objectsOpen: boolean
  inspectorOpen: boolean
  scenesOpen: boolean
  settingsOpen: boolean
  addSheet: AddSheetKind
  /** game controller open → fly mode: menu bar + tool rail hidden (default ON, persisted) */
  padOpen: boolean
  setObjectsOpen: (v: boolean) => void
  setInspectorOpen: (v: boolean) => void
  setScenesOpen: (v: boolean) => void
  setSettingsOpen: (v: boolean) => void
  setAddSheet: (k: AddSheetKind) => void
  setPadOpen: (v: boolean) => void
  closeAllSheets: () => void
}

export const useUi = create<UiState>((set) => ({
  objectsOpen: false,
  inspectorOpen: false,
  scenesOpen: false,
  settingsOpen: false,
  addSheet: null,
  padOpen: readPadOpen(),
  setObjectsOpen: (v) => set({ objectsOpen: v }),
  setInspectorOpen: (v) => set({ inspectorOpen: v }),
  setScenesOpen: (v) => set({ scenesOpen: v }),
  setSettingsOpen: (v) => set({ settingsOpen: v }),
  setAddSheet: (k) => set({ addSheet: k }),
  setPadOpen: (v) => {
    try {
      localStorage.setItem('v3l.pad', v ? '1' : '0')
    } catch {
      /* ignore */
    }
    set({ padOpen: v })
  },
  closeAllSheets: () =>
    set({ objectsOpen: false, inspectorOpen: false, scenesOpen: false, settingsOpen: false, addSheet: null, padOpen: false }),
}))
