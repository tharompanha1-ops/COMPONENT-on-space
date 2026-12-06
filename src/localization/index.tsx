import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react'
import { en, type TKey } from './en'

export type { TKey }

/**
 * English-only app: the Khmer dictionary and language toggle have been removed
 * forever. The provider stays so `t()` call sites need no changes.
 */
export type LangContextValue = {
  t: (key: TKey, vars?: Record<string, string | number>) => string
}

const LangContext = createContext<LangContextValue | null>(null)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const t = useCallback((key: TKey, vars?: Record<string, string | number>): string => {
    let s: string = en[key] ?? String(key)
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v))
      }
    }
    return s
  }, [])

  const value = useMemo<LangContextValue>(() => ({ t }), [t])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

/** Convenience hook returning the translator function directly: `const t = useT()` */
export function useT() {
  return useLang().t
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext)
  if (!ctx) throw new Error('useLang must be used inside <LanguageProvider>')
  return ctx
}
