import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted font (offline-safe): Inter
// · Noto Sans Khmer (Khmer fallback coverage) · Battambang (Khmer display/headings)
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/inter/800.css'
import 'katex/dist/katex.min.css'
import '@/styles/index.css'
import { App } from '@/app/App'

const root = document.getElementById('root')
if (!root) throw new Error('#root not found')

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
