import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { TopNav } from './TopNav'
import { Toasts } from '@/components/ui/Toasts'
import { useUi } from '@/state/uiStore'

/** Full-screen 3D routes: hide the bottom nav to maximize workspace */
const FULLSCREEN_ROUTES = ['/lab', '/studio']

export function AppShell() {
  const location = useLocation()
  const fullscreen = FULLSCREEN_ROUTES.some((r) => location.pathname.startsWith(r))
  const closeAllSheets = useUi((s) => s.closeAllSheets)

  // global ripple: every <button> / .nav-item gets a tap animation at the pointer position
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest('button, .nav-item') as HTMLElement | null
      if (!el || (el as HTMLButtonElement).disabled) return
      const r = el.getBoundingClientRect()
      const d = Math.max(r.width, r.height) * 2.1
      const s = document.createElement('span')
      s.className = 'ripple'
      s.style.width = `${d}px`
      s.style.height = `${d}px`
      s.style.left = `${e.clientX - r.left - d / 2}px`
      s.style.top = `${e.clientY - r.top - d / 2}px`
      el.appendChild(s)
      window.setTimeout(() => s.remove(), 600)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  // close sheets on navigation
  useEffect(() => {
    closeAllSheets()
    if (!fullscreen) window.scrollTo({ top: 0 })
  }, [location.pathname, closeAllSheets, fullscreen])

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden">
      <div className="app-bg" aria-hidden>
        <div className="orb" style={{ width: 340, height: 340, left: '-6%', top: '12%', background: 'var(--accent-2)' }} />
        <div className="orb" style={{ width: 300, height: 300, right: '-8%', top: '55%', background: 'var(--accent-3)', animationDelay: '-8s' }} />
      </div>
      <TopNav />
      <main className="relative min-h-0 flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname.split('/')[0] || 'root'}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={
              fullscreen
                ? 'h-full'
                : 'h-full overflow-y-auto overscroll-contain px-4 pb-[calc(70px+env(safe-area-inset-bottom))] pt-4 sm:px-6 md:pb-8 lg:px-8'
            }
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Toasts />
    </div>
  )
}
