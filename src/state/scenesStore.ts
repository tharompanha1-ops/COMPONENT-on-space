import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SceneSnapshot } from '@/types'

export interface SavedScene {
  name: string
  savedAt: string // ISO date
  snapshot: SceneSnapshot
}

interface ScenesState {
  scenes: Record<string, SavedScene>
  upsert: (scene: SavedScene) => void
  remove: (name: string) => void
  rename: (oldName: string, newName: string) => void
  clear: () => void
}

export const useScenes = create<ScenesState>()(
  persist(
    (set, get) => ({
      scenes: {},
      upsert: (scene) => set({ scenes: { ...get().scenes, [scene.name]: scene } }),
      remove: (name) =>
        set(() => {
          const next = { ...get().scenes }
          delete next[name]
          return { scenes: next }
        }),
      rename: (oldName, newName) =>
        set(() => {
          const prev = { ...get().scenes }
          const scene = prev[oldName]
          if (!scene) return {}
          delete prev[oldName]
          return { scenes: { ...prev, [newName]: { ...scene, name: newName } } }
        }),
      clear: () => set({ scenes: {} }),
    }),
    { name: 'v3l.scenes' },
  ),
)
