import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  THEME_TOKEN_CATALOG,
  applyComponentTheme,
  clearComponentTheme,
  countThemeChanges,
  getDefaultTheme,
  themeToCss,
  tokensForEditorTab,
} from '../tokenCatalog'
import { createTheme } from '../createTheme'

describe('theme tokenCatalog', () => {
  it('every token has --sd- cssVar and default', () => {
    expect(THEME_TOKEN_CATALOG.length).toBeGreaterThan(20)
    for (const t of THEME_TOKEN_CATALOG) {
      expect(t.cssVar.startsWith('--sd-')).toBe(true)
      expect(t.default).toBeTruthy()
      expect(t.label).toBeTruthy()
    }
  })

  it('themeToCss emits overrideable :root block', () => {
    const css = themeToCss({ 'color-primary': '#ff0000' })
    expect(css).toContain(':root {')
    expect(css).toContain('--sd-color-primary: #ff0000;')
    expect(css).toContain('--sd-radius-sm:')
  })

  it('getDefaultTheme covers catalog keys', () => {
    const d = getDefaultTheme()
    expect(Object.keys(d).length).toBe(THEME_TOKEN_CATALOG.length)
  })

  it('editor tabs split color / size / style', () => {
    const color = tokensForEditorTab('color')
    const size = tokensForEditorTab('size')
    const style = tokensForEditorTab('style')
    expect(color.some((g) => g.tokens.some((t) => t.key === 'color-primary'))).toBe(true)
    expect(size.some((g) => g.tokens.some((t) => t.key === 'control-height'))).toBe(true)
    expect(style.some((g) => g.tokens.some((t) => t.key === 'radius'))).toBe(true)
  })

  it('countThemeChanges ignores defaults', () => {
    expect(countThemeChanges({})).toBe(0)
    expect(countThemeChanges({ 'color-primary': '#107fff' })).toBe(0)
    expect(countThemeChanges({ 'color-primary': '#1677ff' })).toBe(1)
  })
})

describe('createTheme · Ant ConfigProvider-style', () => {
  it('merges token overrides', () => {
    const theme = createTheme({ token: { 'color-primary': '#1677ff' } })
    expect(theme.token['color-primary']).toBe('#1677ff')
    expect(theme.overrides['color-primary']).toBe('#1677ff')
    expect(theme.toCss()).toContain('--sd-color-primary: #1677ff;')
  })

  it('compact algorithm shrinks control height', () => {
    const theme = createTheme({ algorithm: 'compact' })
    expect(theme.token['control-height']).toBe('28px')
  })

  it('dark algorithm flips surfaces', () => {
    const theme = createTheme({ algorithm: 'dark' })
    expect(theme.token['color-bg']).toBe('#141414')
    expect(theme.token['color-app']).toBe('#000000')
    expect(theme.overrides['color-fg']).toBeTruthy()
  })

  it('dark + compact + token compose', () => {
    const theme = createTheme({
      algorithm: ['dark', 'compact'],
      token: { 'color-primary': '#00b96b' },
    })
    expect(theme.token['control-height']).toBe('28px')
    expect(theme.token['color-bg']).toBe('#141414')
    expect(theme.token['color-primary']).toBe('#00b96b')
  })

  it('components land as --sd-comp-{Name}-{key}', () => {
    const el = fakeStyleEl()
    const theme = createTheme({
      components: {
        Button: { 'color-primary': '#00aa55' },
      },
    })
    theme.apply(el)
    expect(el.style.getPropertyValue('--sd-comp-Button-color-primary')).toBe('#00aa55')
    clearComponentTheme(el)
    expect(el.style.getPropertyValue('--sd-comp-Button-color-primary')).toBe('')
  })

  it('applyComponentTheme ignores unknown catalog keys', () => {
    const el = fakeStyleEl()
    applyComponentTheme({ Button: { 'not-a-token': '#fff', 'color-primary': '#111' } }, el)
    expect(el.style.getPropertyValue('--sd-comp-Button-color-primary')).toBe('#111')
    expect(el.style.getPropertyValue('--sd-comp-Button-not-a-token')).toBe('')
  })

  it('Input/Select/Switch/Radio/Upload CSS read --sd-comp-*', () => {
    const css = readFileSync(
      new URL('../../styles/tokens.css', import.meta.url),
      'utf8',
    )
    expect(css).toMatch(/--sd-comp-Input-color-primary/)
    expect(css).toMatch(/--sd-comp-Select-color-primary/)
    expect(css).toMatch(/--sd-comp-Switch-color-primary/)
    expect(css).toMatch(/--sd-comp-DatePicker-color-primary/)
    expect(css).toMatch(/--sd-comp-Radio-color-primary/)
    expect(css).toMatch(/--sd-comp-Checkbox-color-primary/)
    expect(css).toMatch(/--sd-comp-Upload-color-primary/)
  })

  it('Pagination primitive reads --sd-comp-Pagination-*', () => {
    const vue = readFileSync(
      new URL('../../primitives/SdPagination.vue', import.meta.url),
      'utf8',
    )
    expect(vue).toMatch(/--sd-comp-Pagination-color-primary/)
    expect(vue).toMatch(/--sd-comp-Pagination-color-ring/)
  })
})

/** node 环境假 DOM：够 applyTheme / applyComponentTheme 读写 */
function fakeStyleEl(): HTMLElement {
  const map = new Map<string, string>()
  const style = {
    setProperty(k: string, v: string) {
      map.set(k, v)
    },
    getPropertyValue(k: string) {
      return map.get(k) ?? ''
    },
    removeProperty(k: string) {
      map.delete(k)
    },
    get length() {
      return map.size
    },
    item(i: number) {
      return [...map.keys()][i] ?? ''
    },
  }
  return { style, dataset: {} as DOMStringMap } as unknown as HTMLElement
}
