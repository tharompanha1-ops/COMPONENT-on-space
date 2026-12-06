import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import { useLang } from '@/localization'

/** Top header — logo only (language toggle removed with Khmer) */
export function TopNav() {
  const { t } = useLang()

  return (
    <header className="acrylic acrylic-sheen sticky top-0 z-50 flex h-[56px] shrink-0 items-center justify-between gap-2 px-3 sm:px-4">
      <Link to="/lab" aria-label={t('a11y.logo')} className="flex items-center gap-2.5">
        <Logo size={34} />
        <div className="leading-none">
          <div className="text-[15px] font-extrabold tracking-wide text-ink" style={{ direction: 'ltr' }}>
            COMPONENT
          </div>
          <div className="text-[13px] font-bold italic text-dim" style={{ direction: 'ltr' }}>
            on space
          </div>
        </div>
      </Link>
    </header>
  )
}
