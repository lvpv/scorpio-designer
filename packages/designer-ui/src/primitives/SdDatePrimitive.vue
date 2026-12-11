<script setup lang="ts">
/**
 * Date 原语 · 对齐 Element Plus DatePicker 交互
 * - 年月日：表头可点年/月下钻，« » 跳十年/年
 * - 时分秒：滚轮列（spinner）+ 确定
 * - 周：整行高亮悬停/选中
 * - 区间：daterange / datetimerange / monthrange / yearrange
 * - 快捷选项：对齐 EP shortcuts（侧栏）
 */
import { computed, nextTick, ref, watch } from 'vue'
import {
  PopoverContent,
  PopoverPortal,
  PopoverTrigger,
} from 'reka-ui'
import {
  buildDateValue,
  defaultFormatForPicker,
  formatDateDisplay,
  formatRangeDisplay,
  formatWeekDisplay,
  normalizeDateDisplayFormat,
  isDateMultiKind,
  isDateRangeKind,
  isQuarterKind,
  normalizeDatePickerKind,
  panelModeForPicker,
  parseDateTime,
  parseQuarter,
  toIsoWeekString,
  toQuarterString,
  toYmd,
  type DateDisplayFormat,
  type DatePickerKind,
  type ParsedDateTime,
} from '../dateFormat'
import {
  builtinDateShortcuts,
  type DateShortcutItem,
} from '../dateShortcuts'
import { Popover } from '../shadcn'
import SdIcon from '../icons/SdIcon.vue'

defineOptions({ inheritAttrs: false })

export type DateModel = string | string[] | [string, string] | null
type PanelView = 'date' | 'month' | 'year' | 'quarter'

const props = withDefaults(
  defineProps<{
    modelValue?: DateModel
    picker?: DatePickerKind | string
    disabled?: boolean
    readonly?: boolean
    size?: 'sm' | 'md' | 'lg'
    id?: string
    name?: string
    min?: string
    max?: string
    clearable?: boolean
    placeholder?: string
    startPlaceholder?: string
    endPlaceholder?: string
    rangeSeparator?: string
    displayFormat?: string
    /** 周起始：0=周日 … 6=周六；默认 1=周一（对齐 EP zh-CN / 氚云） */
    firstDayOfWeek?: number
    /** 显示左侧快捷选项（EP shortcuts） */
    showShortcuts?: boolean
    /** 区间双面板解除联动（EP unlink-panels）；默认联动，右面板=左+1 */
    unlinkPanels?: boolean
    /** 自定义禁用日（yyyy-MM-dd → true=禁用）；与 min/max 叠加 */
    disabledDate?: (ymd: string) => boolean
  }>(),
  {
    modelValue: null,
    picker: 'date',
    disabled: false,
    readonly: false,
    size: 'md',
    clearable: true,
    placeholder: '请选择日期',
    startPlaceholder: '开始日期',
    endPlaceholder: '结束日期',
    rangeSeparator: '至',
    displayFormat: '',
    firstDayOfWeek: 1,
    showShortcuts: false,
    unlinkPanels: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: DateModel]
  change: [value: DateModel]
  clear: []
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

const WEEK_LABELS_SUN = ['日', '一', '二', '三', '四', '五', '六'] as const
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const HOURS = Array.from({ length: 24 }, (_, i) => i)
const MINS = Array.from({ length: 60 }, (_, i) => i)

const open = ref(false)
const hovered = ref(false)
const focused = ref(false)
/** 表头下钻视图（对齐 EP current-view） */
const panelView = ref<PanelView>('date')
const hoverWeek = ref('')
const scrollingCol = ref('')

const firstDayOfWeek = computed(() => {
  const n = Number(props.firstDayOfWeek)
  if (!Number.isFinite(n)) return 1
  return ((Math.floor(n) % 7) + 7) % 7
})
const weekLabels = computed(() => {
  const s = firstDayOfWeek.value
  return [...WEEK_LABELS_SUN.slice(s), ...WEEK_LABELS_SUN.slice(0, s)]
})

const picker = computed(() => normalizeDatePickerKind(props.picker))
const isRange = computed(() => isDateRangeKind(picker.value))
const isMulti = computed(() => isDateMultiKind(picker.value))
const isQuarter = computed(() => isQuarterKind(picker.value))
const format = computed(() => {
  if (props.displayFormat) return normalizeDateDisplayFormat(props.displayFormat)
  return defaultFormatForPicker(picker.value)
})
const mode = computed(() => panelModeForPicker(picker.value))

function baseViewForPicker(): PanelView {
  if (picker.value === 'year' || picker.value === 'yearrange' || picker.value === 'years')
    return 'year'
  if (
    picker.value === 'month' ||
    picker.value === 'monthrange' ||
    picker.value === 'months'
  )
    return 'month'
  if (picker.value === 'quarter' || picker.value === 'quarterrange')
    return 'quarter'
  return 'date'
}

function asSingle(v: DateModel): string {
  if (v == null) return ''
  if (Array.isArray(v)) return v[0] || ''
  return String(v)
}

function asRange(v: DateModel): [string, string] {
  if (Array.isArray(v) && v.length === 2) return [v[0] || '', v[1] || '']
  return ['', '']
}

function asMulti(v: DateModel): string[] {
  if (Array.isArray(v)) return v.map(String).filter(Boolean)
  if (v == null || v === '') return []
  return [String(v)]
}

const draftSingle = ref(asSingle(props.modelValue ?? null))
const draftRange = ref<[string, string]>(asRange(props.modelValue ?? null))
const draftMulti = ref<string[]>(asMulti(props.modelValue ?? null))
const rangePicking = ref<string | null>(null)
/** 选区间时悬停预览结束日（对齐 EP） */
const hoverDay = ref('')

watch(
  () => props.modelValue,
  (v) => {
    draftSingle.value = asSingle(v ?? null)
    draftRange.value = asRange(v ?? null)
    draftMulti.value = asMulti(v ?? null)
    rangePicking.value = null
    hoverDay.value = ''
  },
)

const now = new Date()
const view = ref({ y: now.getFullYear(), m: now.getMonth() + 1 })
const viewRight = ref({
  y: now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear(),
  m: now.getMonth() === 11 ? 1 : now.getMonth() + 2,
})
const yearStart = ref(Math.floor(now.getFullYear() / 10) * 10)
const yearStartRight = ref(Math.floor(now.getFullYear() / 10) * 10 + 10)
const timeParts = ref({ hh: 0, mm: 0, ss: 0 })
const rangeTime = ref({
  start: { hh: 0, mm: 0, ss: 0 },
  end: { hh: 23, mm: 59, ss: 59 },
})

watch(
  draftSingle,
  (v) => {
    const p = parseDateTime(v)
    if (p) {
      view.value = { y: p.y, m: p.m }
      yearStart.value = Math.floor(p.y / 10) * 10
      timeParts.value = { hh: p.hh, mm: p.mm, ss: p.ss }
    }
  },
  { immediate: true },
)

watch(picker, () => {
  panelView.value = baseViewForPicker()
})

const locked = computed(() => props.disabled || props.readonly)
const hasValue = computed(() => {
  if (isMulti.value) return draftMulti.value.length > 0
  if (isRange.value) return Boolean(draftRange.value[0] && draftRange.value[1])
  return draftSingle.value !== ''
})
const canClear = computed(
  () => props.clearable && hasValue.value && !locked.value,
)
const clearVisible = computed(
  () => canClear.value && (hovered.value || focused.value || open.value),
)

const displayText = computed(() => {
  if (isMulti.value) {
    return draftMulti.value.map(formatMultiLabel).join('、')
  }
  if (isRange.value) {
    if (!draftRange.value[0] || !draftRange.value[1]) {
      return `${props.startPlaceholder} ${props.rangeSeparator} ${props.endPlaceholder}`
    }
    if (picker.value === 'quarterrange') {
      return `${draftRange.value[0]} ${props.rangeSeparator} ${draftRange.value[1]}`
    }
    return formatRangeDisplay(
      draftRange.value,
      format.value,
      props.rangeSeparator,
    )
  }
  if (picker.value === 'week') {
    return draftSingle.value ? formatWeekDisplay(draftSingle.value) : ''
  }
  if (picker.value === 'quarter') return draftSingle.value
  return formatDateDisplay(draftSingle.value, format.value as DateDisplayFormat)
})

/** 多选：触发器内用 Tag 展示，对齐下拉多选 */
const showTags = computed(() => isMulti.value && hasValue.value)

function formatMultiLabel(token: string) {
  const label = formatDateDisplay(token, format.value as DateDisplayFormat)
  return label || token
}

const displayTags = computed(() =>
  draftMulti.value.map((value) => ({
    value,
    label: formatMultiLabel(value),
  })),
)

function removeTag(token: string, e: Event) {
  e.preventDefault()
  e.stopPropagation()
  if (typeof (e as MouseEvent).stopImmediatePropagation === 'function') {
    ;(e as MouseEvent).stopImmediatePropagation()
  }
  if (locked.value || !isMulti.value) return
  open.value = false
  if (!draftMulti.value.includes(token)) return
  toggleMulti(token)
}

function toggleMulti(token: string) {
  const cur = [...draftMulti.value]
  const i = cur.indexOf(token)
  if (i >= 0) cur.splice(i, 1)
  else cur.push(token)
  cur.sort()
  draftMulti.value = cur
  emit('update:modelValue', cur)
  emit('change', cur)
}

function pickQuarter(q: number) {
  if (locked.value) return
  const token = toQuarterString(view.value.y, q)
  if (picker.value === 'quarterrange') {
    if (!rangePicking.value) {
      rangePicking.value = token
      return
    }
    let a = rangePicking.value
    let b = token
    if (a > b) [a, b] = [b, a]
    draftRange.value = [a, b]
    rangePicking.value = null
    emit('update:modelValue', [a, b])
    emit('change', [a, b])
    open.value = false
    return
  }
  draftSingle.value = token
  emit('update:modelValue', token)
  emit('change', token)
  open.value = false
}

const titleYearLabel = computed(() => `${view.value.y}年`)
const titleMonthLabel = computed(() => `${view.value.m}月`)
const titleDecade = computed(
  () => `${yearStart.value} – ${yearStart.value + 9}`,
)
const titleLeft = computed(() => {
  if (picker.value === 'yearrange') {
    return `${yearStart.value} – ${yearStart.value + 9}`
  }
  if (picker.value === 'monthrange') return `${view.value.y}年`
  return `${view.value.y}年 ${view.value.m}月`
})
const titleRight = computed(() => {
  if (picker.value === 'yearrange') {
    return `${yearStartRight.value} – ${yearStartRight.value + 9}`
  }
  if (picker.value === 'monthrange') return `${viewRight.value.y}年`
  return `${viewRight.value.y}年 ${viewRight.value.m}月`
})

type DayCell = {
  key: string
  y: number
  m: number
  d: number
  inMonth: boolean
  ymd: string
  disabled: boolean
}

function daysInMonth(y: number, m: number) {
  return new Date(y, m, 0).getDate()
}

function isOutOfRange(ymd: string) {
  const day = ymd.slice(0, 10)
  if (props.min && day < props.min.slice(0, 10)) return true
  if (props.max && day > props.max.slice(0, 10)) return true
  if (props.disabledDate?.(day)) return true
  return false
}

const shortcutList = computed(() =>
  props.showShortcuts ? builtinDateShortcuts(picker.value) : [],
)
const showShortcutBar = computed(() => shortcutList.value.length > 0)

function applyShortcut(item: DateShortcutItem) {
  if (locked.value) return
  const v = item.value
  if (Array.isArray(v)) {
    draftRange.value = [v[0], v[1]]
    rangePicking.value = null
    emit('update:modelValue', [v[0], v[1]])
    emit('change', [v[0], v[1]])
  } else {
    draftSingle.value = v
    emit('update:modelValue', v)
    emit('change', v)
  }
  open.value = false
}

const panelStyle = computed(() => {
  const extra = showShortcutBar.value ? 92 : 0
  if (isRange.value && picker.value !== 'datetimerange') {
    const w = 646 + extra
    return {
      width: `${w}px`,
      minWidth: `${w}px`,
      maxWidth: `min(${w}px, 98vw)`,
    }
  }
  return undefined
})

function buildCells(y: number, m: number): DayCell[] {
  const firstDow = new Date(y, m - 1, 1).getDay()
  const offset = (firstDow - firstDayOfWeek.value + 7) % 7
  const dim = daysInMonth(y, m)
  const prevDim = daysInMonth(y, m === 1 ? 12 : m - 1)
  const list: DayCell[] = []
  for (let i = 0; i < offset; i++) {
    const d = prevDim - offset + 1 + i
    const pm = m === 1 ? 12 : m - 1
    const py = m === 1 ? y - 1 : y
    const ymd = toYmd(py, pm, d)
    list.push({
      key: `p-${ymd}`,
      y: py,
      m: pm,
      d,
      inMonth: false,
      ymd,
      disabled: isOutOfRange(ymd),
    })
  }
  for (let d = 1; d <= dim; d++) {
    const ymd = toYmd(y, m, d)
    list.push({
      key: ymd,
      y,
      m,
      d,
      inMonth: true,
      ymd,
      disabled: isOutOfRange(ymd),
    })
  }
  let next = 1
  while (list.length < 42) {
    const nm = m === 12 ? 1 : m + 1
    const ny = m === 12 ? y + 1 : y
    const ymd = toYmd(ny, nm, next)
    list.push({
      key: `n-${ymd}`,
      y: ny,
      m: nm,
      d: next,
      inMonth: false,
      ymd,
      disabled: isOutOfRange(ymd),
    })
    next += 1
  }
  return list
}

const cellsLeft = computed(() => buildCells(view.value.y, view.value.m))
const cellsRight = computed(() =>
  buildCells(viewRight.value.y, viewRight.value.m),
)
const yearCells = computed(() =>
  Array.from({ length: 12 }, (_, i) => yearStart.value - 1 + i),
)
const yearCellsRight = computed(() =>
  Array.from({ length: 12 }, (_, i) => yearStartRight.value - 1 + i),
)

const selectedYmd = computed(() => {
  const p = parseDateTime(draftSingle.value)
  return p ? toYmd(p.y, p.m, p.d) : ''
})

const selectedWeek = computed(() => {
  if (picker.value !== 'week' || !draftSingle.value) return ''
  return draftSingle.value
})

function cellWeekKey(cell: DayCell) {
  return toIsoWeekString(cell.y, cell.m, cell.d)
}

function rangeBounds(): { lo: string; hi: string } | null {
  const start = (rangePicking.value || draftRange.value[0] || '').slice(0, 10)
  if (!start) return null
  let end = ''
  if (rangePicking.value) {
    end = (hoverDay.value || start).slice(0, 10)
  } else {
    end = (draftRange.value[1] || '').slice(0, 10)
  }
  if (!end) return { lo: start, hi: start }
  return start <= end ? { lo: start, hi: end } : { lo: end, hi: start }
}

function inRangeHighlight(ymd: string) {
  const b = rangeBounds()
  if (!b) return false
  const day = ymd.slice(0, 10)
  return day >= b.lo && day <= b.hi
}

function isRangeStart(ymd: string) {
  const b = rangeBounds()
  return Boolean(b && ymd.slice(0, 10) === b.lo)
}

function isRangeEnd(ymd: string) {
  const b = rangeBounds()
  return Boolean(b && ymd.slice(0, 10) === b.hi)
}

/** @deprecated 兼容；优先用 isRangeStart / isRangeEnd */
function isRangeEdge(ymd: string) {
  return isRangeStart(ymd) || isRangeEnd(ymd)
}

function monthInRange(y: number, m: number) {
  const key = `${y}-${String(m).padStart(2, '0')}`
  const start = rangePicking.value || draftRange.value[0]
  const end = rangePicking.value ? '' : draftRange.value[1]
  if (!start) return false
  const a = start.slice(0, 7)
  if (!end) return key === a
  const b = end.slice(0, 7)
  const lo = a <= b ? a : b
  const hi = a <= b ? b : a
  return key >= lo && key <= hi
}

function yearInRange(y: number) {
  const start = rangePicking.value || draftRange.value[0]
  const end = rangePicking.value ? '' : draftRange.value[1]
  if (!start) return false
  const a = Number(start.slice(0, 4))
  if (!end) return y === a
  const b = Number(end.slice(0, 4))
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  return y >= lo && y <= hi
}

function commitSingle(parts: ParsedDateTime, close = true) {
  let next: string
  if (picker.value === 'week') {
    next = toIsoWeekString(parts.y, parts.m, parts.d)
  } else {
    next = buildDateValue(parts, format.value)
  }
  draftSingle.value = next
  emit('update:modelValue', next)
  emit('change', next)
  if (close && picker.value !== 'datetime') open.value = false
}

function applyTimeToYmd(
  ymd: string,
  t: { hh: number; mm: number; ss: number },
  fmt: DateDisplayFormat,
) {
  const p = parseDateTime(ymd) || {
    y: view.value.y,
    m: view.value.m,
    d: 1,
    hh: 0,
    mm: 0,
    ss: 0,
  }
  return buildDateValue({ ...p, ...t }, fmt)
}

function commitRange(start: string, end: string, close = true) {
  let a = start
  let b = end
  if (a.slice(0, 10) > b.slice(0, 10)) [a, b] = [b, a]
  if (picker.value === 'datetimerange') {
    a = applyTimeToYmd(a, rangeTime.value.start, format.value)
    b = applyTimeToYmd(b, rangeTime.value.end, format.value)
  } else if (picker.value === 'monthrange') {
    a = a.slice(0, 7)
    b = b.slice(0, 7)
    if (a > b) [a, b] = [b, a]
  } else if (picker.value === 'yearrange') {
    a = a.slice(0, 4)
    b = b.slice(0, 4)
    if (a > b) [a, b] = [b, a]
  } else {
    a = a.slice(0, 10)
    b = b.slice(0, 10)
  }
  draftRange.value = [a, b]
  rangePicking.value = null
  emit('update:modelValue', [a, b])
  emit('change', [a, b])
  if (close && picker.value !== 'datetimerange') open.value = false
}

function onOpenChange(v: boolean) {
  if (locked.value) {
    open.value = false
    return
  }
  open.value = v
  if (v) {
    panelView.value = baseViewForPicker()
    void nextTick(scrollSpinners)
  } else {
    rangePicking.value = null
    hoverDay.value = ''
    hoverWeek.value = ''
  }
}

function bumpMonth(src: { y: number; m: number }, delta: number) {
  let { y, m } = src
  m += delta
  if (m < 1) {
    m = 12
    y -= 1
  } else if (m > 12) {
    m = 1
    y += 1
  }
  return { y, m }
}

/** 联动：右面板始终紧挨左面板下一月 */
function linkRightToLeft() {
  viewRight.value = bumpMonth(view.value, 1)
}
/** 联动：左面板始终紧挨右面板上一月 */
function linkLeftToRight() {
  view.value = bumpMonth(viewRight.value, -1)
}
/** 解除联动时仅防止左右月份重叠/倒置 */
function syncRightAfterLeft() {
  const leftKey = view.value.y * 12 + view.value.m
  const rightKey = viewRight.value.y * 12 + viewRight.value.m
  if (rightKey <= leftKey) {
    viewRight.value = bumpMonth(view.value, 1)
  }
}
function syncLeftBeforeRight() {
  const leftKey = view.value.y * 12 + view.value.m
  const rightKey = viewRight.value.y * 12 + viewRight.value.m
  if (leftKey >= rightKey) {
    view.value = bumpMonth(viewRight.value, -1)
  }
}
function afterLeftNav() {
  if (props.unlinkPanels) syncRightAfterLeft()
  else linkRightToLeft()
}
function afterRightNav() {
  if (props.unlinkPanels) syncLeftBeforeRight()
  else linkLeftToRight()
}
function linkDecadeRightToLeft() {
  yearStartRight.value = yearStart.value + 10
}
function linkDecadeLeftToRight() {
  yearStart.value = yearStartRight.value - 10
}
function afterLeftDecadeNav() {
  if (props.unlinkPanels) {
    if (yearStartRight.value <= yearStart.value) {
      yearStartRight.value = yearStart.value + 10
    }
  } else linkDecadeRightToLeft()
}
function afterRightDecadeNav() {
  if (props.unlinkPanels) {
    if (yearStart.value >= yearStartRight.value) {
      yearStart.value = yearStartRight.value - 10
    }
  } else linkDecadeLeftToRight()
}

/** « » / ‹ › 导航，对齐 EP（unlinkPanels 控制双面板是否联动） */
function navPrev(kind: 'decade' | 'year' | 'month', side: 'left' | 'right' | 'single' = 'single') {
  if (kind === 'decade') {
    if (side === 'right') {
      yearStartRight.value -= 10
      afterRightDecadeNav()
    } else {
      yearStart.value -= 10
      if (side === 'left') afterLeftDecadeNav()
    }
    return
  }
  if (kind === 'year') {
    if (side === 'right') {
      if (picker.value === 'yearrange') {
        yearStartRight.value -= 10
        afterRightDecadeNav()
      } else {
        viewRight.value = { y: viewRight.value.y - 1, m: viewRight.value.m }
        afterRightNav()
      }
    } else if (side === 'left') {
      if (picker.value === 'yearrange') {
        yearStart.value -= 10
        afterLeftDecadeNav()
      } else {
        view.value = { y: view.value.y - 1, m: view.value.m }
        afterLeftNav()
      }
    } else {
      view.value = { y: view.value.y - 1, m: view.value.m }
      yearStart.value = Math.floor(view.value.y / 10) * 10
    }
    return
  }
  if (side === 'right') {
    viewRight.value = bumpMonth(viewRight.value, -1)
    afterRightNav()
  } else if (side === 'left') {
    view.value = bumpMonth(view.value, -1)
    afterLeftNav()
  } else view.value = bumpMonth(view.value, -1)
}

function navNext(kind: 'decade' | 'year' | 'month', side: 'left' | 'right' | 'single' = 'single') {
  if (kind === 'decade') {
    if (side === 'right') {
      yearStartRight.value += 10
      afterRightDecadeNav()
    } else {
      yearStart.value += 10
      if (side === 'left') afterLeftDecadeNav()
    }
    return
  }
  if (kind === 'year') {
    if (side === 'right') {
      if (picker.value === 'yearrange') {
        yearStartRight.value += 10
        afterRightDecadeNav()
      } else {
        viewRight.value = { y: viewRight.value.y + 1, m: viewRight.value.m }
        afterRightNav()
      }
    } else if (side === 'left') {
      if (picker.value === 'yearrange') {
        yearStart.value += 10
        afterLeftDecadeNav()
      } else {
        view.value = { y: view.value.y + 1, m: view.value.m }
        afterLeftNav()
      }
    } else {
      view.value = { y: view.value.y + 1, m: view.value.m }
      yearStart.value = Math.floor(view.value.y / 10) * 10
    }
    return
  }
  if (side === 'right') {
    viewRight.value = bumpMonth(viewRight.value, 1)
    afterRightNav()
  } else if (side === 'left') {
    view.value = bumpMonth(view.value, 1)
    afterLeftNav()
  } else view.value = bumpMonth(view.value, 1)
}

function enterYearView() {
  if (picker.value === 'year') return
  yearStart.value = Math.floor(view.value.y / 10) * 10
  panelView.value = 'year'
}

function enterMonthView() {
  if (picker.value === 'month' || picker.value === 'year') return
  panelView.value = 'month'
}

function pickDay(cell: DayCell) {
  if (cell.disabled) return
  if (picker.value === 'dates') {
    toggleMulti(cell.ymd)
    return
  }
  if (isRange.value) {
    const day = cell.ymd
    if (!rangePicking.value) {
      rangePicking.value = day
      return
    }
    commitRange(rangePicking.value, day, picker.value !== 'datetimerange')
    return
  }
  const parts: ParsedDateTime = {
    y: cell.y,
    m: cell.m,
    d: cell.d,
    hh: timeParts.value.hh,
    mm: timeParts.value.mm,
    ss: timeParts.value.ss,
  }
  view.value = { y: cell.y, m: cell.m }
  if (picker.value === 'datetime') {
    commitSingle(parts, false)
    void nextTick(scrollSpinners)
  } else if (picker.value === 'week') commitSingle(parts, true)
  else commitSingle(parts, true)
}

function pickMonth(m: number, side: 'left' | 'right' | 'single' = 'single') {
  if (picker.value === 'months') {
    const key = `${view.value.y}-${String(m).padStart(2, '0')}`
    toggleMulti(key)
    return
  }
  if (picker.value === 'monthrange') {
    const y = side === 'right' ? viewRight.value.y : view.value.y
    const key = `${y}-${String(m).padStart(2, '0')}`
    if (!rangePicking.value) {
      rangePicking.value = key
      return
    }
    commitRange(rangePicking.value, key, true)
    return
  }
  if (picker.value === 'month') {
    commitSingle({ y: view.value.y, m, d: 1, hh: 0, mm: 0, ss: 0 }, true)
    return
  }
  // 下钻回日视图
  view.value = { y: view.value.y, m }
  panelView.value = 'date'
}

function pickYear(y: number, side: 'left' | 'right' | 'single' = 'single') {
  if (side === 'single' && (y < yearStart.value || y > yearStart.value + 9)) {
    return
  }
  if (picker.value === 'years') {
    toggleMulti(String(y))
    return
  }
  if (picker.value === 'yearrange') {
    const key = String(y)
    if (!rangePicking.value) {
      rangePicking.value = key
      return
    }
    commitRange(rangePicking.value, key, true)
    return
  }
  if (picker.value === 'year') {
    commitSingle({ y, m: 1, d: 1, hh: 0, mm: 0, ss: 0 }, true)
    return
  }
  view.value = { y, m: view.value.m }
  yearStart.value = Math.floor(y / 10) * 10
  // EP：从年表选年后进入月表；季度面板留在季度
  panelView.value =
    picker.value === 'quarter' || picker.value === 'quarterrange'
      ? 'quarter'
      : 'month'
}

function setTimePart(which: 'hh' | 'mm' | 'ss', n: number) {
  timeParts.value = { ...timeParts.value, [which]: n }
  const p = parseDateTime(draftSingle.value) || {
    y: view.value.y,
    m: view.value.m,
    d: now.getDate(),
    hh: 0,
    mm: 0,
    ss: 0,
  }
  commitSingle({ ...p, ...timeParts.value }, false)
  void nextTick(scrollSpinners)
}

function setRangeTime(side: 'start' | 'end', which: 'hh' | 'mm' | 'ss', n: number) {
  rangeTime.value = {
    ...rangeTime.value,
    [side]: { ...rangeTime.value[side], [which]: n },
  }
  if (draftRange.value[0] && draftRange.value[1]) {
    commitRange(draftRange.value[0], draftRange.value[1], false)
  }
  void nextTick(scrollSpinners)
}

function scrollSpinners() {
  document
    .querySelectorAll('.sd-date__spinner-item.is-active')
    .forEach((el) => {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    })
}

function confirmDateTime() {
  open.value = false
}

function pickNow() {
  const n = new Date()
  const parts: ParsedDateTime = {
    y: n.getFullYear(),
    m: n.getMonth() + 1,
    d: n.getDate(),
    hh: n.getHours(),
    mm: n.getMinutes(),
    ss: n.getSeconds(),
  }
  view.value = { y: parts.y, m: parts.m }
  timeParts.value = { hh: parts.hh, mm: parts.mm, ss: parts.ss }
  if (isRange.value) {
    const ymd = toYmd(parts.y, parts.m, parts.d)
    rangeTime.value = {
      start: { ...timeParts.value },
      end: { ...timeParts.value },
    }
    commitRange(ymd, ymd, picker.value !== 'datetimerange')
    if (picker.value === 'datetimerange') open.value = false
  } else {
    commitSingle(parts, true)
  }
}

let scrollHideTimer: ReturnType<typeof setTimeout> | null = null
function onSpinnerScroll(colId: string) {
  scrollingCol.value = colId
  if (scrollHideTimer) clearTimeout(scrollHideTimer)
  scrollHideTimer = setTimeout(() => {
    scrollingCol.value = ''
  }, 700)
}

function onClear(e: MouseEvent) {
  e.preventDefault()
  e.stopPropagation()
  draftSingle.value = ''
  draftRange.value = ['', '']
  draftMulti.value = []
  rangePicking.value = null
  const empty: DateModel = isMulti.value ? [] : isRange.value ? null : ''
  emit('update:modelValue', empty)
  emit('change', empty)
  emit('clear')
}

function isMultiSelected(token: string) {
  return draftMulti.value.includes(token)
}

function isQuarterSelected(q: number) {
  const token = toQuarterString(view.value.y, q)
  if (picker.value === 'quarterrange') {
    const start = rangePicking.value || draftRange.value[0]
    const end = rangePicking.value ? rangePicking.value : draftRange.value[1]
    if (!start) return false
    if (!end || start === end) return token === start
    const lo = start <= end ? start : end
    const hi = start <= end ? end : start
    return token >= lo && token <= hi
  }
  return draftSingle.value === token
}

function onFocus(e: FocusEvent) {
  focused.value = true
  emit('focus', e)
}
function onBlur(e: FocusEvent) {
  focused.value = false
  emit('blur', e)
}

const todayStr = toYmd(now.getFullYear(), now.getMonth() + 1, now.getDate())

/** 仅当显示格式带秒时出秒列（避免「时:分」仍显示秒） */
const showSeconds = computed(() => {
  const raw = String(props.displayFormat || format.value || '')
  return /HH:mm:ss|:ss\b/.test(raw)
})

const showDateBody = computed(
  () =>
    !isRange.value &&
    panelView.value === 'date' &&
    (mode.value === 'date' ||
      mode.value === 'datetime' ||
      mode.value === 'week' ||
      picker.value === 'dates'),
)
const showMonthBody = computed(
  () =>
    !isRange.value &&
    picker.value !== 'quarter' &&
    (panelView.value === 'month' ||
      (picker.value === 'month' && panelView.value !== 'year') ||
      (picker.value === 'months' && panelView.value !== 'year')),
)
const showYearBody = computed(() => {
  if (panelView.value !== 'year') return false
  if (
    picker.value === 'years' ||
    picker.value === 'year' ||
    picker.value === 'quarter' ||
    picker.value === 'quarterrange'
  ) {
    return true
  }
  return !isRange.value
})
const showQuarterBody = computed(
  () =>
    (picker.value === 'quarter' || picker.value === 'quarterrange') &&
    panelView.value === 'quarter',
)

function pad2(n: number) {
  return String(n).padStart(2, '0')
}
</script>

<template>
  <Popover :open="open" @update:open="onOpenChange">
    <div
      class="sd-date"
      :class="[
        `sd-date--${size}`,
        `sd-date--picker-${picker}`,
        {
          'is-open': open,
          'is-disabled': disabled,
          'has-value': hasValue,
          'is-clear-visible': clearVisible,
          'is-range': isRange,
          'is-multiple': isMulti,
        },
      ]"
      @mouseenter="hovered = true"
      @mouseleave="hovered = false"
    >
      <div class="sd-date__control">
        <PopoverTrigger
          class="sd-date__trigger sd-input sd-control"
          :class="[
            `sd-input--${size}`,
            {
              'sd-date__trigger--range': isRange,
              'is-tags': showTags,
              'is-multiple': isMulti,
            },
          ]"
          :id="id"
          :disabled="locked"
          @focus="onFocus"
          @blur="onBlur"
        >
          <template v-if="isRange">
            <span
              class="sd-date__range-part"
              :class="{
                'is-placeholder': !(draftRange[0] || rangePicking),
              }"
            >
              {{
                draftRange[0]
                  ? picker === 'quarterrange'
                    ? draftRange[0]
                    : formatDateDisplay(draftRange[0], format)
                  : rangePicking
                    ? picker === 'quarterrange'
                      ? rangePicking
                      : formatDateDisplay(rangePicking, format)
                    : startPlaceholder
              }}
            </span>
            <span class="sd-date__range-sep">{{ rangeSeparator }}</span>
            <span
              class="sd-date__range-part"
              :class="{ 'is-placeholder': !draftRange[1] }"
            >
              {{
                draftRange[1]
                  ? picker === 'quarterrange'
                    ? draftRange[1]
                    : formatDateDisplay(draftRange[1], format)
                  : endPlaceholder
              }}
            </span>
          </template>
          <div v-else-if="showTags" class="sd-date__tags">
            <span
              v-for="tag in displayTags"
              :key="tag.value"
              class="sd-date__tag"
            >
              <span class="sd-date__tag-text">{{ tag.label }}</span>
              <button
                type="button"
                class="sd-date__tag-close"
                tabindex="-1"
                :disabled="locked"
                :aria-label="`移除 ${tag.label}`"
                @pointerdown.stop.prevent="removeTag(tag.value, $event)"
                @mousedown.stop.prevent="removeTag(tag.value, $event)"
                @click.stop.prevent
              >
                <SdIcon name="close" :size="10" />
              </button>
            </span>
          </div>
          <span
            v-else
            class="sd-date__value"
            :class="{ 'is-placeholder': !hasValue }"
          >
            {{ hasValue ? displayText : placeholder }}
          </span>
        </PopoverTrigger>
        <div class="sd-date__suffix">
          <button
            v-if="clearVisible"
            type="button"
            class="sd-affix-btn"
            tabindex="-1"
            aria-label="清除"
            @mousedown.prevent="onClear"
          >
            <SdIcon name="circleX" :size="14" />
          </button>
          <SdIcon v-else name="date" class="sd-date__icon" :size="14" />
        </div>
      </div>
      <input
        v-if="name && !isRange"
        type="hidden"
        :name="name"
        :value="draftSingle"
      />

      <PopoverPortal>
        <PopoverContent
          class="sd-date__panel"
          :class="[
            `sd-date__panel--${mode}`,
            {
              'is-range': isRange,
              'has-time': picker === 'datetime' || picker === 'datetimerange',
              'has-shortcuts': showShortcutBar,
            },
          ]"
          side="bottom"
          :side-offset="4"
          align="start"
          :avoid-collisions="true"
          :style="panelStyle"
        >
          <aside
            v-if="showShortcutBar"
            class="sd-date__shortcuts"
            aria-label="快捷选项"
          >
            <button
              v-for="item in shortcutList"
              :key="item.text"
              type="button"
              class="sd-date__shortcut"
              @mousedown.prevent="applyShortcut(item)"
            >
              {{ item.text }}
            </button>
          </aside>
          <div class="sd-date__main">
          <!-- ===== 季度 / 季度范围 ===== -->
          <template v-if="showQuarterBody">
            <div class="sd-date__head">
              <button type="button" class="sd-date__nav" aria-label="上一年" @mousedown.prevent="navPrev('year')">«</button>
              <button
                type="button"
                class="sd-date__title-btn"
                @mousedown.prevent="enterYearView"
              >
                {{ titleYearLabel }}
              </button>
              <button type="button" class="sd-date__nav" aria-label="下一年" @mousedown.prevent="navNext('year')">»</button>
            </div>
            <div class="sd-date__month-grid sd-date__quarter-grid">
              <button
                v-for="q in 4"
                :key="q"
                type="button"
                class="sd-date__month"
                :class="{ 'is-selected': isQuarterSelected(q) }"
                @mousedown.prevent="pickQuarter(q)"
              >
                Q{{ q }}
              </button>
            </div>
            <p v-if="picker === 'quarterrange' && rangePicking" class="sd-date__hint">
              已选开始季度，请再选结束
            </p>
          </template>

          <!-- ===== 区间（季度范围走 showQuarterBody） ===== -->
          <template v-else-if="isRange && picker !== 'quarterrange'">
            <!-- monthrange -->
            <div v-if="picker === 'monthrange'" class="sd-date__range">
              <div class="sd-date__range-col">
                <div class="sd-date__head">
                  <button type="button" class="sd-date__nav" aria-label="上一年" @mousedown.prevent="navPrev('year', 'left')">«</button>
                  <div class="sd-date__title">{{ titleLeft }}</div>
                  <span class="sd-date__nav-spacer" />
                </div>
                <div class="sd-date__month-grid">
                  <button
                    v-for="m in MONTHS"
                    :key="'ml-' + m"
                    type="button"
                    class="sd-date__month"
                    :class="{
                      'is-selected': monthInRange(view.y, m) && (String(rangePicking || draftRange[0]).slice(0, 7) === `${view.y}-${pad2(m)}` || String(draftRange[1]).slice(0, 7) === `${view.y}-${pad2(m)}`),
                      'is-in-range': monthInRange(view.y, m),
                    }"
                    @mousedown.prevent="pickMonth(m, 'left')"
                  >
                    {{ m }} 月
                  </button>
                </div>
              </div>
              <div class="sd-date__range-col">
                <div class="sd-date__head">
                  <span class="sd-date__nav-spacer" />
                  <div class="sd-date__title">{{ titleRight }}</div>
                  <button type="button" class="sd-date__nav" aria-label="下一年" @mousedown.prevent="navNext('year', 'right')">»</button>
                </div>
                <div class="sd-date__month-grid">
                  <button
                    v-for="m in MONTHS"
                    :key="'mr-' + m"
                    type="button"
                    class="sd-date__month"
                    :class="{
                      'is-in-range': monthInRange(viewRight.y, m),
                    }"
                    @mousedown.prevent="pickMonth(m, 'right')"
                  >
                    {{ m }} 月
                  </button>
                </div>
              </div>
            </div>

            <!-- yearrange -->
            <div v-else-if="picker === 'yearrange'" class="sd-date__range">
              <div class="sd-date__range-col">
                <div class="sd-date__head">
                  <button type="button" class="sd-date__nav" @mousedown.prevent="navPrev('decade', 'left')">«</button>
                  <div class="sd-date__title">{{ titleLeft }}</div>
                  <span class="sd-date__nav-spacer" />
                </div>
                <div class="sd-date__year-grid">
                  <button
                    v-for="y in yearCells"
                    :key="'yl-' + y"
                    type="button"
                    class="sd-date__year"
                    :class="{
                      'is-out': y < yearStart || y > yearStart + 9,
                      'is-in-range': yearInRange(y),
                    }"
                    @mousedown.prevent="pickYear(y, 'left')"
                  >
                    {{ y }}
                  </button>
                </div>
              </div>
              <div class="sd-date__range-col">
                <div class="sd-date__head">
                  <span class="sd-date__nav-spacer" />
                  <div class="sd-date__title">{{ titleRight }}</div>
                  <button type="button" class="sd-date__nav" @mousedown.prevent="navNext('decade', 'right')">»</button>
                </div>
                <div class="sd-date__year-grid">
                  <button
                    v-for="y in yearCellsRight"
                    :key="'yr-' + y"
                    type="button"
                    class="sd-date__year"
                    :class="{
                      'is-out': y < yearStartRight || y > yearStartRight + 9,
                      'is-in-range': yearInRange(y),
                    }"
                    @mousedown.prevent="pickYear(y, 'right')"
                  >
                    {{ y }}
                  </button>
                </div>
              </div>
            </div>

            <!-- daterange / datetimerange -->
            <div v-else class="sd-date__body-row">
              <div class="sd-date__range">
                <div class="sd-date__range-col">
                  <div class="sd-date__head">
                    <button type="button" class="sd-date__nav" aria-label="上一年" @mousedown.prevent="navPrev('year', 'left')">«</button>
                    <button type="button" class="sd-date__nav" aria-label="上一月" @mousedown.prevent="navPrev('month', 'left')">
                      <SdIcon name="chevronLeft" :size="16" />
                    </button>
                    <div class="sd-date__title sd-date__title--plain">{{ titleLeft }}</div>
                    <span class="sd-date__nav-spacer" />
                    <span class="sd-date__nav-spacer" />
                  </div>
                  <div class="sd-date__week">
                    <span v-for="w in weekLabels" :key="'l' + w">{{ w }}</span>
                  </div>
                  <div class="sd-date__grid is-range-grid" @mouseleave="hoverDay = ''">
                    <button
                      v-for="cell in cellsLeft"
                      :key="'l-' + cell.key"
                      type="button"
                      class="sd-date__day"
                      :class="{
                        'is-out': !cell.inMonth,
                        'is-today': cell.ymd === todayStr,
                        'is-in-range': inRangeHighlight(cell.ymd),
                        'is-range-start': isRangeStart(cell.ymd),
                        'is-range-end': isRangeEnd(cell.ymd),
                        'is-disabled': cell.disabled,
                      }"
                      :disabled="cell.disabled"
                      @mouseenter="rangePicking ? (hoverDay = cell.ymd) : undefined"
                      @mousedown.prevent="pickDay(cell)"
                    >
                      <span class="sd-date__day-inner">{{ cell.d }}</span>
                    </button>
                  </div>
                </div>
                <div class="sd-date__range-col">
                  <div class="sd-date__head">
                    <span class="sd-date__nav-spacer" />
                    <span class="sd-date__nav-spacer" />
                    <div class="sd-date__title sd-date__title--plain">{{ titleRight }}</div>
                    <button type="button" class="sd-date__nav" aria-label="下一月" @mousedown.prevent="navNext('month', 'right')">
                      <SdIcon name="chevronRight" :size="16" />
                    </button>
                    <button type="button" class="sd-date__nav" aria-label="下一年" @mousedown.prevent="navNext('year', 'right')">»</button>
                  </div>
                  <div class="sd-date__week">
                    <span v-for="w in weekLabels" :key="'r' + w">{{ w }}</span>
                  </div>
                  <div class="sd-date__grid is-range-grid" @mouseleave="hoverDay = ''">
                    <button
                      v-for="cell in cellsRight"
                      :key="'r-' + cell.key"
                      type="button"
                      class="sd-date__day"
                      :class="{
                        'is-out': !cell.inMonth,
                        'is-today': cell.ymd === todayStr,
                        'is-in-range': inRangeHighlight(cell.ymd),
                        'is-range-start': isRangeStart(cell.ymd),
                        'is-range-end': isRangeEnd(cell.ymd),
                        'is-disabled': cell.disabled,
                      }"
                      :disabled="cell.disabled"
                      @mouseenter="rangePicking ? (hoverDay = cell.ymd) : undefined"
                      @mousedown.prevent="pickDay(cell)"
                    >
                      <span class="sd-date__day-inner">{{ cell.d }}</span>
                    </button>
                  </div>
                </div>
              </div>
              <div
                v-if="picker === 'datetimerange'"
                class="sd-date__time-panel sd-date__time-panel--range"
                :class="{ 'is-with-seconds': showSeconds }"
              >
                <div class="sd-date__time-block">
                  <div class="sd-date__spinner">
                    <div
                      class="sd-date__spinner-col"
                      :class="{ 'is-scrolling': scrollingCol === 'sh' }"
                      @scroll.passive="onSpinnerScroll('sh')"
                    >
                      <button
                        v-for="h in HOURS"
                        :key="'sh-' + h"
                        type="button"
                        class="sd-date__spinner-item"
                        :class="{ 'is-active': rangeTime.start.hh === h }"
                        @mousedown.prevent="setRangeTime('start', 'hh', h)"
                      >
                        {{ pad2(h) }}
                      </button>
                    </div>
                    <div
                      class="sd-date__spinner-col"
                      :class="{ 'is-scrolling': scrollingCol === 'sm' }"
                      @scroll.passive="onSpinnerScroll('sm')"
                    >
                      <button
                        v-for="m in MINS"
                        :key="'sm-' + m"
                        type="button"
                        class="sd-date__spinner-item"
                        :class="{ 'is-active': rangeTime.start.mm === m }"
                        @mousedown.prevent="setRangeTime('start', 'mm', m)"
                      >
                        {{ pad2(m) }}
                      </button>
                    </div>
                    <div
                      v-if="showSeconds"
                      class="sd-date__spinner-col"
                      :class="{ 'is-scrolling': scrollingCol === 'ss0' }"
                      @scroll.passive="onSpinnerScroll('ss0')"
                    >
                      <button
                        v-for="s in MINS"
                        :key="'ss0-' + s"
                        type="button"
                        class="sd-date__spinner-item"
                        :class="{ 'is-active': rangeTime.start.ss === s }"
                        @mousedown.prevent="setRangeTime('start', 'ss', s)"
                      >
                        {{ pad2(s) }}
                      </button>
                    </div>
                  </div>
                </div>
                <div class="sd-date__time-block">
                  <div class="sd-date__spinner">
                    <div
                      class="sd-date__spinner-col"
                      :class="{ 'is-scrolling': scrollingCol === 'eh' }"
                      @scroll.passive="onSpinnerScroll('eh')"
                    >
                      <button
                        v-for="h in HOURS"
                        :key="'eh-' + h"
                        type="button"
                        class="sd-date__spinner-item"
                        :class="{ 'is-active': rangeTime.end.hh === h }"
                        @mousedown.prevent="setRangeTime('end', 'hh', h)"
                      >
                        {{ pad2(h) }}
                      </button>
                    </div>
                    <div
                      class="sd-date__spinner-col"
                      :class="{ 'is-scrolling': scrollingCol === 'em' }"
                      @scroll.passive="onSpinnerScroll('em')"
                    >
                      <button
                        v-for="m in MINS"
                        :key="'em-' + m"
                        type="button"
                        class="sd-date__spinner-item"
                        :class="{ 'is-active': rangeTime.end.mm === m }"
                        @mousedown.prevent="setRangeTime('end', 'mm', m)"
                      >
                        {{ pad2(m) }}
                      </button>
                    </div>
                    <div
                      v-if="showSeconds"
                      class="sd-date__spinner-col"
                      :class="{ 'is-scrolling': scrollingCol === 'es' }"
                      @scroll.passive="onSpinnerScroll('es')"
                    >
                      <button
                        v-for="s in MINS"
                        :key="'es-' + s"
                        type="button"
                        class="sd-date__spinner-item"
                        :class="{ 'is-active': rangeTime.end.ss === s }"
                        @mousedown.prevent="setRangeTime('end', 'ss', s)"
                      >
                        {{ pad2(s) }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="picker === 'datetimerange'" class="sd-date__footer">
              <button type="button" class="sd-date__now" @mousedown.prevent="pickNow">
                此刻
              </button>
              <button type="button" class="sd-date__confirm" @mousedown.prevent="confirmDateTime">
                确定
              </button>
            </div>
            <p v-if="rangePicking" class="sd-date__hint">已选开始，请再选结束</p>
          </template>

          <!-- ===== 单选：年面板（含下钻） ===== -->
          <template v-else-if="showYearBody">
            <div class="sd-date__head">
              <button type="button" class="sd-date__nav" aria-label="上一年代" @mousedown.prevent="navPrev('decade')">«</button>
              <div class="sd-date__title sd-date__title--plain">{{ titleDecade }}</div>
              <button type="button" class="sd-date__nav" aria-label="下一年代" @mousedown.prevent="navNext('decade')">»</button>
            </div>
            <div class="sd-date__year-grid">
              <button
                v-for="y in yearCells"
                :key="y"
                type="button"
                class="sd-date__year"
                :class="{
                  'is-out': y < yearStart || y > yearStart + 9,
                  'is-selected':
                    picker === 'years'
                      ? isMultiSelected(String(y))
                      : parseDateTime(draftSingle)?.y === y,
                  'is-today': y === now.getFullYear(),
                }"
                @mousedown.prevent="pickYear(y)"
              >
                {{ y }}
              </button>
            </div>
            <p v-if="picker === 'years'" class="sd-date__hint">可多选年份，点清除或关闭结束</p>
          </template>

          <!-- ===== 单选：月面板 ===== -->
          <template v-else-if="showMonthBody">
            <div class="sd-date__head">
              <button type="button" class="sd-date__nav" aria-label="上一年" @mousedown.prevent="navPrev('year')">«</button>
              <button
                type="button"
                class="sd-date__title-btn"
                @mousedown.prevent="enterYearView"
              >
                {{ titleYearLabel }}
              </button>
              <button type="button" class="sd-date__nav" aria-label="下一年" @mousedown.prevent="navNext('year')">»</button>
            </div>
            <div class="sd-date__month-grid">
              <button
                v-for="m in MONTHS"
                :key="m"
                type="button"
                class="sd-date__month"
                :class="{
                  'is-selected':
                    picker === 'months'
                      ? isMultiSelected(`${view.y}-${pad2(m)}`)
                      : parseDateTime(draftSingle)?.y === view.y &&
                        parseDateTime(draftSingle)?.m === m,
                  'is-today':
                    view.y === now.getFullYear() && m === now.getMonth() + 1,
                }"
                @mousedown.prevent="pickMonth(m)"
              >
                {{ m }} 月
              </button>
            </div>
            <p v-if="picker === 'months'" class="sd-date__hint">可多选月份</p>
          </template>

          <!-- ===== 日 / 周 / 日期时间 ===== -->
          <template v-else-if="showDateBody">
            <div class="sd-date__body-row">
              <div class="sd-date__calendar">
                <div class="sd-date__head">
                  <button type="button" class="sd-date__nav" aria-label="上一年" @mousedown.prevent="navPrev('year')">«</button>
                  <button type="button" class="sd-date__nav" aria-label="上一月" @mousedown.prevent="navPrev('month')">
                    <SdIcon name="chevronLeft" :size="16" />
                  </button>
                  <div class="sd-date__title-group">
                    <button type="button" class="sd-date__title-btn" @mousedown.prevent="enterYearView">
                      {{ titleYearLabel }}
                    </button>
                    <button type="button" class="sd-date__title-btn" @mousedown.prevent="enterMonthView">
                      {{ titleMonthLabel }}
                    </button>
                  </div>
                  <button type="button" class="sd-date__nav" aria-label="下一月" @mousedown.prevent="navNext('month')">
                    <SdIcon name="chevronRight" :size="16" />
                  </button>
                  <button type="button" class="sd-date__nav" aria-label="下一年" @mousedown.prevent="navNext('year')">»</button>
                </div>
                <div class="sd-date__week">
                  <span v-for="w in weekLabels" :key="w">{{ w }}</span>
                </div>
                <div
                  class="sd-date__grid"
                  :class="{ 'is-week-mode': picker === 'week' }"
                  @mouseleave="hoverWeek = ''"
                >
                  <button
                    v-for="cell in cellsLeft"
                    :key="cell.key"
                    type="button"
                    class="sd-date__day"
                    :class="{
                      'is-out': !cell.inMonth,
                      'is-today': cell.ymd === todayStr,
                      'is-selected':
                        picker === 'week'
                          ? cellWeekKey(cell) === selectedWeek
                          : picker === 'dates'
                            ? isMultiSelected(cell.ymd)
                            : cell.ymd === selectedYmd,
                      'is-in-week':
                        picker === 'week' &&
                        (cellWeekKey(cell) === selectedWeek ||
                          cellWeekKey(cell) === hoverWeek),
                      'is-disabled': cell.disabled,
                    }"
                    :disabled="cell.disabled"
                    @mouseenter="
                      picker === 'week' ? (hoverWeek = cellWeekKey(cell)) : undefined
                    "
                    @mousedown.prevent="pickDay(cell)"
                  >
                    <span class="sd-date__day-inner">{{ cell.d }}</span>
                  </button>
                </div>
              </div>

              <!-- 时分秒滚轮 · 对齐氚云 -->
              <div
                v-if="picker === 'datetime'"
                class="sd-date__time-panel"
                :class="{ 'is-with-seconds': showSeconds }"
              >
                <div class="sd-date__spinner">
                  <div
                    class="sd-date__spinner-col"
                    aria-label="时"
                    :class="{ 'is-scrolling': scrollingCol === 'hh' }"
                    @scroll.passive="onSpinnerScroll('hh')"
                  >
                    <button
                      v-for="h in HOURS"
                      :key="'h-' + h"
                      type="button"
                      class="sd-date__spinner-item"
                      :class="{ 'is-active': timeParts.hh === h }"
                      @mousedown.prevent="setTimePart('hh', h)"
                    >
                      {{ pad2(h) }}
                    </button>
                  </div>
                  <div
                    class="sd-date__spinner-col"
                    aria-label="分"
                    :class="{ 'is-scrolling': scrollingCol === 'mm' }"
                    @scroll.passive="onSpinnerScroll('mm')"
                  >
                    <button
                      v-for="m in MINS"
                      :key="'m-' + m"
                      type="button"
                      class="sd-date__spinner-item"
                      :class="{ 'is-active': timeParts.mm === m }"
                      @mousedown.prevent="setTimePart('mm', m)"
                    >
                      {{ pad2(m) }}
                    </button>
                  </div>
                  <div
                    v-if="showSeconds"
                    class="sd-date__spinner-col"
                    aria-label="秒"
                    :class="{ 'is-scrolling': scrollingCol === 'ss' }"
                    @scroll.passive="onSpinnerScroll('ss')"
                  >
                    <button
                      v-for="s in MINS"
                      :key="'s-' + s"
                      type="button"
                      class="sd-date__spinner-item"
                      :class="{ 'is-active': timeParts.ss === s }"
                      @mousedown.prevent="setTimePart('ss', s)"
                    >
                      {{ pad2(s) }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="picker === 'datetime'" class="sd-date__footer">
              <button type="button" class="sd-date__now" @mousedown.prevent="pickNow">
                此刻
              </button>
              <button type="button" class="sd-date__confirm" @mousedown.prevent="confirmDateTime">
                确定
              </button>
            </div>
          </template>
          </div>
        </PopoverContent>
      </PopoverPortal>
    </div>
  </Popover>
</template>
