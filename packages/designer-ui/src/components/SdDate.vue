<script setup lang="ts">
/**
 * 日期 / 日期范围 · 对齐 Element Plus DatePicker
 * - schema.type: `date` | `dateRange`（货架两项）
 * - props.picker ≡ EP `type`
 *   - date → date / datetime / month / year / week
 *   - dateRange → daterange / datetimerange / monthrange / yearrange
 * - 氚云 displayFormat / defaultToday 叠在 picker 之上
 */
import { computed, inject, onMounted, watch } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import {
  defaultFormatForPicker,
  isDateMultiKind,
  isDateRangeKind,
  normalizeDatePickerKind,
  placeholderForPicker,
  todayYmd,
  type DatePickerKind,
} from '../dateFormat'
import { fieldAdaptersKey } from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'
import SdDatePrimitive from '../primitives/SdDatePrimitive.vue'
import type { DateModel } from '../primitives/SdDatePrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: DateModel] }>()
const adapters = inject(fieldAdaptersKey, null)

const picker = computed<DatePickerKind>(() => {
  const fromProp = props.node.props?.picker
  if (fromProp != null && fromProp !== '') {
    return normalizeDatePickerKind(fromProp)
  }
  const t = String(props.node.type ?? 'date')
  if (t === 'dateRange' || t === 'daterange') return 'daterange'
  if (t === 'dateTimeRange' || t === 'datetimerange') return 'datetimerange'
  if (t === 'monthrange' || t === 'yearrange') return t
  if (t === 'datetime' || t === 'month' || t === 'year' || t === 'week') return t
  return 'date'
})

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const clearable = computed(() => props.node.props?.clearable !== false)
const placeholder = computed(() =>
  String(props.node.props?.placeholder ?? placeholderForPicker(picker.value)),
)
const startPlaceholder = computed(() =>
  String(props.node.props?.startPlaceholder ?? '开始日期'),
)
const endPlaceholder = computed(() =>
  String(props.node.props?.endPlaceholder ?? '结束日期'),
)
const rangeSeparator = computed(() =>
  String(props.node.props?.rangeSeparator ?? '至'),
)
const firstDayOfWeek = computed(() => {
  const n = Number(props.node.props?.firstDayOfWeek)
  if (!Number.isFinite(n)) return 1
  return ((Math.floor(n) % 7) + 7) % 7
})
const displayFormat = computed(() => {
  if (props.node.props?.displayFormat) {
    return String(props.node.props.displayFormat)
  }
  return defaultFormatForPicker(picker.value)
})
const defaultToday = computed(() => Boolean(props.node.props?.defaultToday))
const isRange = computed(() => isDateRangeKind(picker.value))
/** EP shortcuts：属性面板开关，默认关 */
const showShortcuts = computed(() => Boolean(props.node.props?.shortcuts))
/** EP unlink-panels：区间双日历独立翻页（仅 range）；未配置时默认开 */
const unlinkPanels = computed(() => props.node.props?.unlinkPanels !== false)
/** 属性面板：禁用周六日（默认关） */
const disableWeekends = computed(() =>
  Boolean(props.node.props?.disableWeekends),
)
/** 禁用今天之前 / 之后（映射到 primitive min/max） */
const boundMin = computed(() => {
  if (props.node.props?.min) return String(props.node.props.min)
  if (props.node.props?.disablePast) return todayYmd()
  return undefined
})
const boundMax = computed(() => {
  if (props.node.props?.max) return String(props.node.props.max)
  if (props.node.props?.disableFuture) return todayYmd()
  return undefined
})

/** 属性「禁用周末」+ 宿主 adapters.disabledDate 叠加 */
const disabledDateFn = computed(() => {
  const host = adapters?.disabledDate
  const weekends = disableWeekends.value
  if (!host && !weekends) return undefined
  return (ymd: string) => {
    if (weekends) {
      const w = new Date(`${ymd.slice(0, 10)}T00:00:00`).getDay()
      if (w === 0 || w === 6) return true
    }
    return Boolean(host?.(ymd))
  }
})

const model = computed<DateModel>(() => {
  const v = props.modelValue
  if (isRange.value) {
    if (Array.isArray(v) && v.length >= 2) {
      return [String(v[0] ?? ''), String(v[1] ?? '')]
    }
    return null
  }
  if (isDateMultiKind(picker.value)) {
    if (Array.isArray(v)) return v.map(String).filter((x) => x.trim() !== '')
    if (v == null || v === '') return []
    return [String(v)]
  }
  if (v == null) return ''
  if (Array.isArray(v)) return String(v[0] ?? '')
  return String(v)
})

function applyDefaultToday() {
  // 设计画布 preview=true 不回写；预览/运行态由 defaults 管线 + 此处双保险
  if (props.preview) return
  if (!defaultToday.value) return
  if (isRange.value || picker.value === 'week' || isDateMultiKind(picker.value))
    return
  if (String(props.node.props?.defaultValueMode ?? '') === 'formula') return
  const cur = props.modelValue
  if (cur != null && String(cur).trim() !== '') return
  const today = todayYmd()
  if (picker.value === 'year') emit('update:modelValue', today.slice(0, 4))
  else if (picker.value === 'month') emit('update:modelValue', today.slice(0, 7))
  else if (picker.value === 'datetime') {
    emit('update:modelValue', `${today} 00:00:00`)
  } else if (picker.value === 'quarter') {
    const q = Math.floor(new Date().getMonth() / 3) + 1
    emit('update:modelValue', `${today.slice(0, 4)}-Q${q}`)
  } else emit('update:modelValue', today)
}

onMounted(applyDefaultToday)
watch([defaultToday, picker], () => applyDefaultToday())
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '日期'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdDatePrimitive
      :model-value="model"
      :picker="picker"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :clearable="clearable"
      :placeholder="placeholder"
      :start-placeholder="startPlaceholder"
      :end-placeholder="endPlaceholder"
      :range-separator="rangeSeparator"
      :display-format="displayFormat"
      :first-day-of-week="firstDayOfWeek"
      :show-shortcuts="showShortcuts"
      :unlink-panels="isRange && unlinkPanels"
      :min="boundMin"
      :max="boundMax"
      :disabled-date="disabledDateFn"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
