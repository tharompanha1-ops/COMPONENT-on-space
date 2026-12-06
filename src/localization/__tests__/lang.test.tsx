import { describe, it, expect } from 'vitest'
import { LanguageProvider } from '../index'

describe('LanguageProvider (English-only)', () => {
  const t = LanguageProvider // sanity: provider exists
  it('exports provider', () => {
    expect(t).toBeDefined()
  })
})
