import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../canvasField.css'),
  'utf8',
)

describe('canvasField.css · 氚云画布态', () => {
  it('选中为虚线框 + 淡底', () => {
    expect(css).toMatch(/\.sd-canvas-field\.is-designing\.is-selected/)
    expect(css).toMatch(/1px\s+dashed/)
    expect(css).toMatch(/--sd-color-field-selected/)
    expect(css).toMatch(/#f3f7ff/i)
  })

  it('悬停未选为 #E8F3FF；由 is-field-hover 标最内层', () => {
    expect(css).toMatch(/#e8f3ff/i)
    expect(css).toMatch(/is-field-hover/)
    expect(css).toMatch(
      /\.sd-canvas-field\.is-designing\.is-field-hover:not\(\.is-selected\)::before/,
    )
  })

  it('设计态禁用控件强制可用外观（主题底色 token）', () => {
    expect(css).toMatch(/\.sd-canvas-field\.is-designing \.sd-control:disabled/)
    expect(css).toMatch(/opacity:\s*1\s*!important/)
    expect(css).toMatch(
      /background(?:-color)?:\s*var\(--sd-color-bg,\s*#fff\)\s*!important/,
    )
  })

  it('设计态标签与占位色对齐氚云', () => {
    expect(css).toMatch(/--sd-color-label/)
    expect(css).toMatch(/--sd-color-placeholder/)
  })
})
