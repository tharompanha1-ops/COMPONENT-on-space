import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import type { Theme } from '@/types'

export type ThemeContextValue = {
  theme: Theme
  setTheme: (t: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = 'v3l.theme'

/** Light-only app: the theme is fixed and the toggle has been removed. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme: Theme = 'light'

  useEffect(() => {
    document.documentElement.dataset.theme = 'light'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', '#eef2f9')
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }, [])

  const setTheme = useCallback((_t: Theme) => {}, [])
  const toggleTheme = useCallback(() => {}, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}

/** Colors for the 3D scene per theme */
export const THEME3D = {
  dark: {
    bg: '#0a0f1a',
    grid: '#22304a',
    gridCenter: '#33476b',
    gridSide: '#1a2540',
    tickLabel: '#9fb3d4',
    originLabel: '#c8d5ec',
  },
  light: {
    bg: '#e7edf7',
    grid: '#c3cfe3',
    gridCenter: '#9fb0cd',
    gridSide: '#d3dded',
    tickLabel: '#4a5c7e',
    originLabel: '#2c3a55',
  },
} as const
