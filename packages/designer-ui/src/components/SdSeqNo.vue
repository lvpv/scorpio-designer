<script setup lang="ts">
/**
 * 流水号 · 对标氚云
 * 运行态新增无真号：灰底「系统自动生成」；
 * 设计态：按 segments 拼样例（含表单控件段时从 getFormulaContext 取值）；
 * 真号仍由宿主提交后生成。
 */
import { computed, inject } from 'vue'
import type { SdFieldProps } from '../types'
import { fieldSubtitle, fieldTooltip } from '../fieldChrome'
import { fieldAdaptersKey } from '../fieldAdapters'
import {
  buildSeqPreview,
  normalizeSeqSegments,
  stringifySeqFieldValue,
} from '../seqCatalog'
import SdFieldLabel from './SdFieldLabel.vue'

const PLACEHOLDER = '系统自动生成'

const props = defineProps<SdFieldProps>()
const adapters = inject(fieldAdaptersKey, null)

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))

const segments = computed(() =>
  normalizeSeqSegments(props.node.props?.segments, {
    dateFormat: props.node.props?.dateFormat,
    digits: props.node.props?.digits,
    resetBy: props.node.props?.resetBy,
    prefix: props.node.props?.prefix,
  }),
)

const designing = computed(() => Boolean(props.preview))

const text = computed(() => {
  if (props.modelValue != null && props.modelValue !== '') {
    return String(props.modelValue)
  }
  const fromHost = adapters?.getSystemValue?.('seqNo')
  if (fromHost != null && fromHost !== '') return String(fromHost)

  /* 运行态新增：占位文案，不展示规则样例 */
  if (!designing.value) return PLACEHOLDER

  /* 设计态：按规则拼样例，便于看格式 */
  const ctx = adapters?.getFormulaContext?.()
  const values = ctx?.values ?? {}
  const fieldValues: Record<string, string> = {}
  const fieldLabels: Record<string, string> = {}
  for (const s of segments.value) {
    if (s.kind !== 'field') continue
    const code = String(s.fieldCode || '').trim()
    if (!code) continue
    fieldLabels[code] = code
    const filled = stringifySeqFieldValue(values[code])
    if (filled) fieldValues[code] = filled
  }

  return buildSeqPreview({
    segments: segments.value,
    fieldValues,
    fieldLabels,
  }).text
})

const isPlaceholder = computed(
  () =>
    (props.modelValue == null || props.modelValue === '') &&
    text.value === PLACEHOLDER,
)
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '流水号'"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <div
      class="sd-system sd-control is-readonly"
      :class="{ 'is-placeholder': isPlaceholder }"
      aria-readonly="true"
    >
      {{ text }}
    </div>
  </div>
</template>
