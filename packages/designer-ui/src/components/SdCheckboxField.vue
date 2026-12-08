<script setup lang="ts">
/** 复选字段 · 氚云复选框 + EP Checkbox Group · shadcn/Reka 原语 */
import { computed } from 'vue'
import type { SdFieldProps, SelectOption } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdCheckboxGroupPrimitive from '../primitives/SdCheckboxGroupPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, false),
)
const readonly = computed(
  () => fieldReadonly(props.node) || Boolean(props.preview),
)
const options = computed<SelectOption[]>(() => {
  const raw = props.node.props?.options
  return Array.isArray(raw) ? (raw as SelectOption[]) : []
})
const direction = computed(() =>
  props.node.props?.direction === 'vertical' ? 'vertical' : 'horizontal',
)
const colorful = computed(() => Boolean(props.node.props?.colorful))
const value = computed(() => {
  const v = props.modelValue
  if (Array.isArray(v)) return v as string[]
  if (v == null || v === '') return [] as string[]
  return [String(v)]
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '复选框'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdCheckboxGroupPrimitive
      :model-value="value"
      :options="options"
      :direction="direction"
      :colorful="colorful"
      :disabled="isDisabled"
      :readonly="readonly"
      :name="node.code"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
