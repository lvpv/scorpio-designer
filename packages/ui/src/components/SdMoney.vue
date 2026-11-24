<script setup lang="ts">
/** 金额 · 数字 + 货币前缀（默认 ¥） */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdNumberPrimitive from '../primitives/SdNumberPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const readonly = computed(() => fieldReadonly(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const symbol = computed(() =>
  String(props.node.props?.currencySymbol ?? '¥'),
)
const precision = computed(() => {
  const v = props.node.props?.precision
  if (v == null || v === '') return 2
  return Number(v)
})
const model = computed(() => {
  const v = props.modelValue
  if (v == null || v === '') return null
  const n = Number(v)
  return Number.isFinite(n) ? n : null
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '金额'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <div class="sd-money">
      <span class="sd-money__prefix">{{ symbol }}</span>
      <SdNumberPrimitive
        :model-value="model"
        :disabled="isDisabled"
        :readonly="readonly && !isDisabled"
        :precision="precision"
        :thousand-separator="node.props?.thousandSeparator !== false"
        :controls="false"
        placeholder="0.00"
        @update:model-value="emit('update:modelValue', $event)"
      />
    </div>
  </div>
</template>
