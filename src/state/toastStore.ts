import { create } from 'zustand'
import type { TKey } from '@/localization/en'

export type ToastKind = 'info' | 'error' | 'success'

export interface Toast {
  id: number
  kind: ToastKind
  key: TKey
  vars?: Record<string, string | number>
}

interface ToastState {
  toasts: Toast[]
  push: (kind: ToastKind, key: TKey, vars?: Record<string, string | number>) => void
  dismiss: (id: number) => void
}

let toastId = 1

export const useToast = create<ToastState>((set, get) => ({
  toasts: [],
  push: (kind, key, vars) => {
    const id = toastId++
    set({ toasts: [...get().toasts.slice(-2), { id, kind, key, vars }] })
    window.setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== id) })
    }, 2800)
  },
  dismiss: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))

export function toastError(key: Parameters<ToastState['push']>[1], vars?: Record<string, string | number>) {
  useToast.getState().push('error', key, vars)
}
export function toastSuccess(key: Parameters<ToastState['push']>[1], vars?: Record<string, string | number>) {
  useToast.getState().push('success', key, vars)
}
export function toastInfo(key: Parameters<ToastState['push']>[1], vars?: Record<string, string | number>) {
  useToast.getState().push('info', key, vars)
}
