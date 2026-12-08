import { describe, expect, it } from 'vitest'
import { EP_PARITY, epParitySummary } from '../epParity'
import { DATE_PICKER_OPTIONS, isDateRangeKind } from '../dateFormat'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

describe('EP 对齐清单', () => {
  it('has parity catalog with majority done', () => {
    const s = epParitySummary()
    expect(s.total).toBeGreaterThan(20)
    expect(s.done).toBeGreaterThan(s.later)
  })

  it('date picker options cover EP single + range types', () => {
    const values = DATE_PICKER_OPTIONS.map((o) => o.value)
    expect(values).toContain('date')
    expect(values).toContain('datetime')
    expect(values).toContain('week')
    expect(values).toContain('daterange')
    expect(values).toContain('datetimerange')
    expect(values).toContain('monthrange')
    expect(values).toContain('yearrange')
    expect(isDateRangeKind('daterange')).toBe(true)
    expect(isDateRangeKind('date')).toBe(false)
  })

  it('builtins register date + dateRange shelves', () => {
    const plugins = readFileSync(join(root, 'createBuiltinPlugins.ts'), 'utf8')
    expect(plugins).toMatch(/type: 'date'/)
    expect(plugins).toMatch(/type: 'dateRange'/)
    expect(plugins).toMatch(/startPlaceholder/)
    expect(plugins).toMatch(/multiple: false/)
  })

  it('SdSelectControl accepts options prop (not native option slots alone)', () => {
    const ctrl = readFileSync(
      join(root, 'primitives/SdSelectControl.vue'),
      'utf8',
    )
    expect(ctrl).toMatch(/options\?:/)
    expect(ctrl).toMatch(/resolvedOptions/)
  })
})
