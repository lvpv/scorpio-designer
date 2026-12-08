<script setup lang="ts">
/**
 * 流水号 · 对标氚云
 * 设计态 / 预览态无真号时：按 segments 拼样例；
 * 含「表单控件」段时，从 getFormulaContext().values 取现值替换（空则保留 {字段} 占位）。
 * 真号仍由宿主提交时生成。
 */
import { computed, inject } from 'vue'
import type { SdFieldProps } from '../types'
import { fieldSubtitle, fieldTooltip } from '../fieldChrome'
import { fieldAdaptersKey } from '../fieldAdapters'
import { buildSeqPreview, normalizeSeqSegments } from '../seqCatalog'
import SdFieldLabel from './SdFieldLabel.vue'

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

function stringifyFieldValue(raw: unknown): string {
  if (raw == null) return ''
  if (Array.isArray(raw)) return raw.map(String).filter(Boolean).join(',')
  if (typeof raw === 'object') return ''
  const s = String(raw).trim()
  return s
}

const text = computed(() => {
  if (props.modelValue != null && props.modelValue !== '') {
    return String(props.modelValue)
  }
  const fromHost = adapters?.getSystemValue?.('seqNo')
  if (fromHost != null && fromHost !== '') return String(fromHost)

  /* 订阅预览填报值：依赖变更时重算控件段 */
  const ctx = adapters?.getFormulaContext?.()
  const values = ctx?.values ?? {}
  const fieldValues: Record<string, string> = {}
  const fieldLabels: Record<string, string> = {}
  for (const s of segments.value) {
    if (s.kind !== 'field') continue
    const code = String(s.fieldCode || '').trim()
    if (!code) continue
    fieldLabels[code] = code
    const filled = stringifyFieldValue(values[code])
    if (filled) fieldValues[code] = filled
  }

  return buildSeqPreview({
    segments: segments.value,
    fieldValues,
    fieldLabels,
  }).text
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '流水号'"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <div class="sd-system sd-control is-readonly" aria-readonly="true">
      {{ text }}
    </div>
  </div>
</template>
