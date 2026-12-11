/** 氚云 / EP DatePicker · 类型、格式、周次 */

/** 对齐 Element Plus DatePicker `type` */
export type DatePickerKind =
  | 'date'
  | 'datetime'
  | 'month'
  | 'year'
  | 'week'
  | 'dates'
  | 'months'
  | 'years'
  | 'quarter'
  | 'daterange'
  | 'datetimerange'
  | 'monthrange'
  | 'yearrange'
  | 'quarterrange'

/** 日期控件可选 type（非区间）· 对齐 EP DatePicker · 面板已上线 */
export const DATE_SINGLE_OPTIONS: {
  value: DatePickerKind
  label: string
  defaultFormat: string
}[] = [
  { value: 'date', label: '日期', defaultFormat: 'yyyy-MM-dd' },
  { value: 'datetime', label: '日期时间', defaultFormat: 'yyyy-MM-dd HH:mm:ss' },
  { value: 'month', label: '月份', defaultFormat: 'yyyy-MM' },
  { value: 'year', label: '年份', defaultFormat: 'yyyy' },
  { value: 'week', label: '周', defaultFormat: 'yyyy-[W]ww' },
  { value: 'quarter', label: '季度', defaultFormat: 'yyyy-[Q]Q' },
]

/**
 * 多选 picker：primitive 已有骨架，面板暂不开放（可见=必须可用）。
 * 能力齐后并入 DATE_SINGLE_OPTIONS。
 */
export const DATE_SINGLE_OPTIONS_RESERVED: {
  value: DatePickerKind
  label: string
  defaultFormat: string
}[] = [
  { value: 'dates', label: '多个日期', defaultFormat: 'yyyy-MM-dd' },
  { value: 'months', label: '多个月份', defaultFormat: 'yyyy-MM' },
  { value: 'years', label: '多个年份', defaultFormat: 'yyyy' },
]

/** 日期范围控件可选 type · 对齐 EP DatePicker range */
export const DATE_RANGE_OPTIONS: {
  value: DatePickerKind
  label: string
  defaultFormat: string
}[] = [
  { value: 'daterange', label: '日期范围', defaultFormat: 'yyyy-MM-dd' },
  {
    value: 'datetimerange',
    label: '日期时间范围',
    defaultFormat: 'yyyy-MM-dd HH:mm:ss',
  },
  { value: 'monthrange', label: '月份范围', defaultFormat: 'yyyy-MM' },
  { value: 'yearrange', label: '年份范围', defaultFormat: 'yyyy' },
  { value: 'quarterrange', label: '季度范围', defaultFormat: 'yyyy-[Q]Q' },
]

/** 全集（适配层 / 兼容；含面板未开放的 reserved） */
export const DATE_PICKER_OPTIONS = [
  ...DATE_SINGLE_OPTIONS,
  ...DATE_SINGLE_OPTIONS_RESERVED,
  ...DATE_RANGE_OPTIONS,
]

export const DATE_RANGE_KINDS = new Set<DatePickerKind>([
  'daterange',
  'datetimerange',
  'monthrange',
  'yearrange',
  'quarterrange',
])

/** EP dates / months / years · 多选值为 string[] */
export const DATE_MULTI_KINDS = new Set<DatePickerKind>([
  'dates',
  'months',
  'years',
])

export function isDateRangeKind(kind: DatePickerKind): boolean {
  return DATE_RANGE_KINDS.has(kind)
}

export function isDateMultiKind(kind: DatePickerKind): boolean {
  return DATE_MULTI_KINDS.has(kind)
}

export function isQuarterKind(kind: DatePickerKind): boolean {
  return kind === 'quarter' || kind === 'quarterrange'
}

/** `2026-Q1` */
export function toQuarterString(y: number, q: number): string {
  return `${y}-Q${q}`
}

export function parseQuarter(raw: string): { y: number; q: number } | null {
  const m = /^(\d{4})-Q([1-4])$/i.exec(String(raw).trim())
  if (!m) return null
  return { y: Number(m[1]), q: Number(m[2]) }
}

export const DATE_DISPLAY_FORMAT_OPTIONS = [
  { label: '年-月-日', value: 'yyyy-MM-dd' },
  { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
  { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
  { label: '年-月', value: 'yyyy-MM' },
  { label: '年', value: 'yyyy' },
] as const

export type DateDisplayFormat =
  (typeof DATE_DISPLAY_FORMAT_OPTIONS)[number]['value']

export type DatePanelMode = 'date' | 'month' | 'year' | 'datetime' | 'week' | 'range'

export function normalizeDatePickerKind(raw: unknown): DatePickerKind {
  const s = String(raw ?? 'date')
  const hit = DATE_PICKER_OPTIONS.find((o) => o.value === s)
  return hit ? hit.value : 'date'
}

/** 字段 type 或 props.picker → picker */
export function resolveDatePicker(
  type: unknown,
  propsPicker: unknown,
): DatePickerKind {
  if (propsPicker != null && propsPicker !== '') {
    return normalizeDatePickerKind(propsPicker)
  }
  const t = String(type ?? 'date')
  if (t === 'dateRange' || t === 'daterange') return 'daterange'
  if (t === 'dateTimeRange' || t === 'datetimerange') return 'datetimerange'
  if (
    t === 'datetime' ||
    t === 'month' ||
    t === 'year' ||
    t === 'week' ||
    t === 'date'
  ) {
    return t
  }
  return 'date'
}

export type DateFormatSelectOption = { value: string; label: string }

/**
 * 属性面板「显示格式」选项：随 picker 联动。
 * 避免出现「类型已是月份，格式下拉仍只有年-月-日 / 值不在选项里」的错位。
 */
export function displayFormatOptionsForPicker(
  picker: DatePickerKind,
): DateFormatSelectOption[] {
  switch (picker) {
    case 'datetime':
    case 'datetimerange':
      return [
        { value: 'yyyy-MM-dd HH:mm', label: '年-月-日 时:分' },
        { value: 'yyyy-MM-dd HH:mm:ss', label: '年-月-日 时:分:秒' },
      ]
    case 'month':
    case 'monthrange':
    case 'months':
      return [{ value: 'yyyy-MM', label: '年-月' }]
    case 'year':
    case 'yearrange':
    case 'years':
      return [{ value: 'yyyy', label: '年' }]
    case 'week':
      return [{ value: 'yyyy-[W]ww', label: '年-周（ISO）' }]
    case 'quarter':
    case 'quarterrange':
      return [{ value: 'yyyy-[Q]Q', label: '年-季度' }]
    case 'date':
    case 'dates':
    case 'daterange':
    default:
      return [{ value: 'yyyy-MM-dd', label: '年-月-日' }]
  }
}

/** 切换类型时写入的默认显示格式（必须落在 displayFormatOptionsForPicker 内） */
export function defaultDisplayFormatForPicker(picker: DatePickerKind): string {
  const opts = displayFormatOptionsForPicker(picker)
  const hit = DATE_PICKER_OPTIONS.find((o) => o.value === picker)
  const preferred = hit?.defaultFormat
  if (preferred && opts.some((o) => o.value === preferred)) return preferred
  return opts[0]?.value ?? 'yyyy-MM-dd'
}

export function defaultFormatForPicker(picker: DatePickerKind): DateDisplayFormat {
  const f = defaultDisplayFormatForPicker(picker)
  if (f === 'yyyy-[W]ww' || f === 'yyyy-[Q]Q') return 'yyyy-MM-dd'
  return normalizeDateDisplayFormat(f)
}

export function panelModeForPicker(picker: DatePickerKind): DatePanelMode {
  switch (picker) {
    case 'year':
    case 'years':
      return 'year'
    case 'month':
    case 'months':
      return 'month'
    case 'week':
      return 'week'
    case 'datetime':
      return 'datetime'
    case 'quarter':
    case 'quarterrange':
      return 'month'
    case 'daterange':
    case 'datetimerange':
    case 'monthrange':
    case 'yearrange':
      return 'range'
    case 'dates':
      return 'date'
    default:
      return 'date'
  }
}

export function normalizeDateDisplayFormat(raw: unknown): DateDisplayFormat {
  const s = String(raw ?? 'yyyy-MM-dd')
  const hit = DATE_DISPLAY_FORMAT_OPTIONS.find((o) => o.value === s)
  return hit ? hit.value : 'yyyy-MM-dd'
}

/** @deprecated 用 panelModeForPicker；保留兼容 */
export function panelModeForFormat(format: DateDisplayFormat): DatePanelMode {
  if (format === 'yyyy') return 'year'
  if (format === 'yyyy-MM') return 'month'
  if (format === 'yyyy-MM-dd HH:mm' || format === 'yyyy-MM-dd HH:mm:ss') {
    return 'datetime'
  }
  return 'date'
}

export function toYmd(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

export function todayYmd(now = new Date()): string {
  return toYmd(now.getFullYear(), now.getMonth() + 1, now.getDate())
}

export type ParsedDateTime = {
  y: number
  m: number
  d: number
  hh: number
  mm: number
  ss: number
}

export function parseDateTime(raw: string): ParsedDateTime | null {
  const s = raw.trim()
  if (!s) return null
  const week = /^(\d{4})-W(\d{2})$/i.exec(s)
  if (week) {
    const monday = mondayOfIsoWeek(Number(week[1]), Number(week[2]))
    return {
      y: monday.getFullYear(),
      m: monday.getMonth() + 1,
      d: monday.getDate(),
      hh: 0,
      mm: 0,
      ss: 0,
    }
  }
  const full =
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(s)
  if (full) {
    return {
      y: Number(full[1]),
      m: Number(full[2]),
      d: Number(full[3]),
      hh: Number(full[4] ?? 0),
      mm: Number(full[5] ?? 0),
      ss: Number(full[6] ?? 0),
    }
  }
  const ym = /^(\d{4})-(\d{2})$/.exec(s)
  if (ym) {
    return {
      y: Number(ym[1]),
      m: Number(ym[2]),
      d: 1,
      hh: 0,
      mm: 0,
      ss: 0,
    }
  }
  const y = /^(\d{4})$/.exec(s)
  if (y) {
    return { y: Number(y[1]), m: 1, d: 1, hh: 0, mm: 0, ss: 0 }
  }
  return null
}

export function buildDateValue(
  parts: ParsedDateTime,
  format: DateDisplayFormat,
): string {
  const ymd = toYmd(parts.y, parts.m, parts.d)
  const hh = String(parts.hh).padStart(2, '0')
  const mm = String(parts.mm).padStart(2, '0')
  const ss = String(parts.ss).padStart(2, '0')
  switch (format) {
    case 'yyyy':
      return String(parts.y)
    case 'yyyy-MM':
      return `${parts.y}-${String(parts.m).padStart(2, '0')}`
    case 'yyyy-MM-dd HH:mm':
      return `${ymd} ${hh}:${mm}`
    case 'yyyy-MM-dd HH:mm:ss':
      return `${ymd} ${hh}:${mm}:${ss}`
    default:
      return ymd
  }
}

export function canonicalizeDateValue(
  raw: string,
  format: DateDisplayFormat,
): string {
  const p = parseDateTime(raw)
  if (!p) return ''
  return buildDateValue(p, format)
}

export function formatDateDisplay(
  canonical: string,
  format: DateDisplayFormat,
): string {
  const p = parseDateTime(canonical)
  if (!p) return ''
  return buildDateValue(p, format)
}

/* —— ISO week —— */

export function isoWeekInfo(date: Date): { year: number; week: number } {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  )
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return { year: d.getUTCFullYear(), week }
}

export function mondayOfIsoWeek(year: number, week: number): Date {
  const simple = new Date(year, 0, 1 + (week - 1) * 7)
  const dow = simple.getDay()
  const monday = new Date(simple)
  const diff = dow <= 4 ? 1 - dow : 8 - dow
  monday.setDate(simple.getDate() + diff)
  return monday
}

export function toIsoWeekString(y: number, m: number, d: number): string {
  const info = isoWeekInfo(new Date(y, m - 1, d))
  return `${info.year}-W${String(info.week).padStart(2, '0')}`
}

export function formatWeekDisplay(isoWeek: string): string {
  const m = /^(\d{4})-W(\d{2})$/i.exec(isoWeek.trim())
  if (!m) return isoWeek
  return `${m[1]} 第 ${Number(m[2])} 周`
}

export function formatRangeDisplay(
  range: [string, string] | null | undefined,
  format: DateDisplayFormat,
  separator = '至',
): string {
  if (!range?.[0] || !range?.[1]) return ''
  return `${formatDateDisplay(range[0], format)} ${separator} ${formatDateDisplay(range[1], format)}`
}

export function placeholderForPicker(picker: DatePickerKind): string {
  switch (picker) {
    case 'datetime':
      return '请选择日期时间'
    case 'month':
      return '请选择月份'
    case 'year':
      return '请选择年份'
    case 'week':
      return '请选择周'
    case 'daterange':
      return '请选择日期范围'
    case 'datetimerange':
      return '请选择日期时间范围'
    case 'monthrange':
      return '请选择月份范围'
    case 'yearrange':
      return '请选择年份范围'
    default:
      return '请选择日期'
  }
}
