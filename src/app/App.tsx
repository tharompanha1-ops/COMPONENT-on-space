import { HashRouter } from 'react-router-dom'
import { LanguageProvider } from '@/localization'
import { ThemeProvider } from '@/localization/ThemeProvider'
import { AppRoutes } from './router'

export function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <HashRouter>
          <AppRoutes />
        </HashRouter>
      </LanguageProvider>
    </ThemeProvider>
  )
}
