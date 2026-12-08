<script setup lang="ts">
/**
 * 数字 = SdFieldLabel + SdNumberPrimitive（真步进）
 * 氚云：format 数值/百分比 · precision / thousandSeparator · EP：min/max/step/controls
 */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { normalizeNumberFormat } from '../numberFormat'
import SdFieldLabel from './SdFieldLabel.vue'
import SdNumberPrimitive from '../primitives/SdNumberPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{
  'update:modelValue': [value: number | null]
  blur: [event: FocusEvent]
}>()

const required = computed(() => Boolean(props.node.props?.required))
const placeholder = computed(() => String(props.node.props?.placeholder ?? ''))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const readonly = computed(() => fieldReadonly(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const clearable = computed(() => props.node.props?.clearable !== false)

const min = computed(() =>
  props.node.props?.min != null && props.node.props.min !== ''
    ? Number(props.node.props.min)
    : undefined,
)
const max = computed(() =>
  props.node.props?.max != null && props.node.props.max !== ''
    ? Number(props.node.props.max)
    : undefined,
)
const step = computed(() =>
  props.node.props?.step != null && props.node.props.step !== ''
    ? Number(props.node.props.step)
    : 1,
)
const precision = computed(() => {
  const v = props.node.props?.precision
  if (v == null || v === '') return null
  return Number(v)
})
const thousandSeparator = computed(() =>
  Boolean(props.node.props?.thousandSeparator),
)
const controls = computed(() => props.node.props?.controls !== false)
/** EP：`right` 右侧叠放；空字符串 = 左减右增 */
const controlsPosition = computed<'right' | ''>(() =>
  props.node.props?.controlsPosition === '' ||
  props.node.props?.controlsPosition === 'both'
    ? ''
    : 'right',
)
const stepStrictly = computed(() => Boolean(props.node.props?.stepStrictly))
const numberFormat = computed(() =>
  normalizeNumberFormat(props.node.props?.format),
)
const suffix = computed(() =>
  numberFormat.value === 'percent' ? '%' : '',
)
/**
 * EP value-on-clear：null | number | 'min' | 'max'
 * 清除后落到该值（min/max 取字段边界）
 */
const valueOnClear = computed<number | null>(() => {
  const raw = props.node.props?.valueOnClear
  if (raw === 'min') {
    return min.value != null && Number.isFinite(min.value) ? min.value : null
  }
  if (raw === 'max') {
    return max.value != null && Number.isFinite(max.value) ? max.value : null
  }
  if (raw == null || raw === '') return null
  const n = Number(raw)
  return Number.isFinite(n) ? n : null
})

/** schema / 画布可能传入 ""；原语只接受 number | null */
const numberValue = computed<number | null>(() => {
  const v = props.modelValue as unknown
  if (v == null || v === '') return null
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '数字'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdNumberPrimitive
      :model-value="numberValue"
      :placeholder="placeholder"
      :min="min"
      :max="max"
      :step="step"
      :step-strictly="stepStrictly"
      :precision="precision"
      :thousand-separator="thousandSeparator"
      :controls="controls"
      :controls-position="controlsPosition"
      :value-on-clear="valueOnClear"
      :suffix="suffix"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :clearable="clearable"
      @update:model-value="emit('update:modelValue', $event)"
      @blur="emit('blur', $event)"
    />
  </div>
</template>
