<script setup lang="ts">
/** 系统只读字段 · getSystemValue(systemKey) */
import { computed, inject } from 'vue'
import type { SdFieldProps } from '../types'
import { fieldSubtitle, fieldTooltip } from '../fieldChrome'
import { fieldAdaptersKey, missingAdapterHint } from '../fieldAdapters'
import SdFieldLabel from './SdFieldLabel.vue'

const props = defineProps<SdFieldProps>()
const adapters = inject(fieldAdaptersKey, null)

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const systemKey = computed(() =>
  String(props.node.props?.systemKey ?? 'createdAt'),
)

const text = computed(() => {
  if (props.modelValue != null && props.modelValue !== '') {
    return String(props.modelValue)
  }
  const fn = adapters?.getSystemValue
  if (!fn) {
    console.info(`[SdSystem] ${missingAdapterHint('getSystemValue')}`)
    return '—'
  }
  const v = fn(systemKey.value)
  return v == null || v === '' ? '—' : String(v)
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '系统字段'"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <div class="sd-system sd-control" aria-readonly="true">{{ text }}</div>
  </div>
</template>
