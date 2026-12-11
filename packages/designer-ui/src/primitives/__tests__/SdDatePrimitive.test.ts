import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  formatRangeDisplay,
  formatWeekDisplay,
  normalizeDatePickerKind,
  panelModeForPicker,
  resolveDatePicker,
  toIsoWeekString,
  todayYmd,
} from '../../dateFormat'

const dir = dirname(fileURLToPath(import.meta.url))
const primitive = readFileSync(join(dir, '../SdDatePrimitive.vue'), 'utf8')
const field = readFileSync(join(dir, '../../components/SdDate.vue'), 'utf8')
const plugins = readFileSync(join(dir, '../../createBuiltinPlugins.ts'), 'utf8')
const tokens = readFileSync(join(dir, '../../styles/tokens.css'), 'utf8')

describe('SdDate · date + dateRange 货架 + EP 面板', () => {
  it('primitive supports EP drill / spinner / week row / range trigger', () => {
    expect(primitive).toMatch(/daterange|datetimerange/)
    expect(primitive).toMatch(/picker === 'week'/)
    expect(primitive).toMatch(/sd-date__range/)
    expect(primitive).toMatch(/sd-date__range-part/)
    expect(primitive).toMatch(/toIsoWeekString/)
    expect(primitive).toMatch(/sd-date__spinner/)
    expect(primitive).toMatch(/enterYearView/)
    expect(primitive).toMatch(/enterMonthView/)
    expect(primitive).toMatch(/is-in-week/)
    expect(primitive).toMatch(/firstDayOfWeek/)
    expect(primitive).toMatch(/sd-date__now/)
    expect(primitive).toMatch(/is-range-start/)
    expect(primitive).toMatch(/is-range-end/)
    expect(primitive).toMatch(/sd-date__day-inner/)
    expect(primitive).toMatch(/monthrange/)
    expect(primitive).toMatch(/yearrange/)
    expect(primitive).toMatch(/showShortcuts/)
    expect(primitive).toMatch(/sd-date__shortcuts/)
    expect(primitive).toMatch(/applyShortcut/)
    expect(primitive).toMatch(/unlinkPanels/)
    expect(primitive).toMatch(/linkRightToLeft|afterLeftNav/)
    expect(primitive).toMatch(/disabledDate/)
    expect(primitive).toMatch(/sd-date__tags/)
    expect(primitive).toMatch(/sd-date__tag-close/)
    expect(primitive).toMatch(/removeTag/)
  })

  it('multi date tags share soft primary styles with select tags', () => {
    expect(tokens).toMatch(/\.sd-date__trigger\.is-tags/)
    expect(tokens).toMatch(/\.sd-date__tag\s*\{/)
    expect(tokens).toMatch(
      /\.sd-select__tag,\s*\.sd-date__tag\s*\{[^}]*--sd-color-primary-soft/s,
    )
  })

  it('datetime spinner follows calendar height and columns scroll', () => {
    expect(tokens).toMatch(/\.sd-date__panel\.has-time \.sd-date__time-panel\s*\{[^}]*position:\s*absolute/s)
    expect(tokens).toMatch(/\.sd-date__panel\.has-time \.sd-date__body-row\s*\{[^}]*padding-right:\s*var\(--sd-date-time-w/s)
    expect(tokens).toMatch(/\.sd-date__spinner\s*\{[^}]*height:\s*100%/s)
    expect(tokens).toMatch(/\.sd-date__spinner-col\s*\{[^}]*overflow-y:\s*auto/s)
  })

  it('spinner scrollbar stays thin, symmetric gutter, no hover jitter', () => {
    expect(tokens).toMatch(/scrollbar-gutter:\s*stable both-edges/)
    expect(tokens).toMatch(/\.sd-date__spinner-col::-webkit-scrollbar\s*\{[^}]*width:\s*3px/s)
    expect(tokens).not.toMatch(/\.sd-date__spinner-col::-webkit-scrollbar\s*\{[^}]*width:\s*0/s)
  })

  it('SdDate reads props.picker and supports dateRange type', () => {
    expect(field).toMatch(/normalizeDatePickerKind/)
    expect(field).toMatch(/props\.picker/)
    expect(field).toMatch(/dateRange/)
    expect(field).toMatch(/daterange/)
    expect(field).toMatch(/showShortcuts|shortcuts/)
    expect(field).toMatch(/disablePast/)
    expect(field).toMatch(/disableFuture/)
    expect(field).toMatch(/disableWeekends/)
    expect(field).toMatch(/unlinkPanels/)
    expect(field).toMatch(/fieldAdaptersKey/)
    expect(field).toMatch(/disabledDate/)
  })

  it('fieldAdapters exposes disabledDate host hook', () => {
    const adapters = readFileSync(join(dir, '../../fieldAdapters.ts'), 'utf8')
    expect(adapters).toMatch(/disabledDate\?:\s*\(ymd: string\)\s*=>\s*boolean/)
  })

  it('builtins register date + dateRange shelves', () => {
    expect(plugins).toMatch(/type: 'date'/)
    expect(plugins).toMatch(/type: 'dateRange'/)
    expect(plugins).toMatch(/picker: 'date'/)
    expect(plugins).toMatch(/picker: 'daterange'/)
    expect(plugins).toMatch(/'unlinkPanels'/)
    expect(plugins).toMatch(/'disableWeekends'/)
    for (const t of ['datetime', 'month', 'year', 'week', 'dateTimeRange']) {
      expect(plugins).not.toMatch(new RegExp(`type: '${t}'`))
    }
  })

  it('dateFormat helpers for week/range/picker', () => {
    expect(normalizeDatePickerKind('week')).toBe('week')
    expect(normalizeDatePickerKind('daterange')).toBe('daterange')
    expect(normalizeDatePickerKind('datetimerange')).toBe('datetimerange')
    expect(panelModeForPicker('daterange')).toBe('range')
    expect(panelModeForPicker('year')).toBe('year')
    expect(resolveDatePicker('dateRange', undefined)).toBe('daterange')
    expect(resolveDatePicker('date', 'datetime')).toBe('datetime')
    expect(resolveDatePicker('date', 'daterange')).toBe('daterange')
    expect(toIsoWeekString(2026, 3, 16)).toMatch(/^2026-W\d{2}$/)
    expect(formatWeekDisplay('2026-W12')).toBe('2026 第 12 周')
    expect(formatRangeDisplay(['2026-01-01', '2026-01-07'], 'yyyy-MM-dd')).toBe(
      '2026-01-01 至 2026-01-07',
    )
    expect(
      formatRangeDisplay(['2026-01-01', '2026-01-07'], 'yyyy-MM-dd', '~'),
    ).toBe('2026-01-01 ~ 2026-01-07')
    expect(todayYmd(new Date('2026-11-23T12:00:00'))).toBe('2026-11-23')
  })
})
