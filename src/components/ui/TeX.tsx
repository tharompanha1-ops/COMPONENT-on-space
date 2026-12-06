import { useMemo } from 'react'
import katex from 'katex'
import { cn } from '@/utils/cn'

interface TeXProps {
  children: string
  block?: boolean
  className?: string
}

/** Renders LaTeX via KaTeX (fonts are bundled locally, works offline) */
export function TeX({ children, block = false, className }: TeXProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(children, {
        throwOnError: false,
        displayMode: block,
        output: 'html',
        strict: false,
      })
    } catch {
      return `<span>${children}</span>`
    }
  }, [children, block])

  if (block) {
    return <div className={cn('tex-block', className)} dangerouslySetInnerHTML={{ __html: html }} />
  }
  return <span className={cn('tex-inline', className)} dangerouslySetInnerHTML={{ __html: html }} />
}
