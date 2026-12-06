// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { TeX } from '../TeX'

describe('TeX component', () => {
  it('renders inline KaTeX html', () => {
    const { container } = render(<TeX>{'\\vec{a}\\cdot\\vec{b}'}</TeX>)
    expect(container.querySelector('.katex')).toBeTruthy()
  })

  it('renders block KaTeX with display mode', () => {
    const { container } = render(<TeX block>{'|\\vec{a}| = \\sqrt{a_x^2}'}</TeX>)
    expect(container.querySelector('.katex-display')).toBeTruthy()
  })

  it('does not throw on malformed latex', () => {
    expect(() => render(<TeX>{'\\frac{'}</TeX>)).not.toThrow()
    expect(render(<TeX>{'\\frac{'}</TeX>).container.textContent).toBeTruthy()
  })
})
