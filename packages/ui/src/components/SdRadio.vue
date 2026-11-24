<script setup lang="ts">
/** 单选字段 · 氚云单选框 + EP Radio · shadcn/Reka 原语 */
import { computed } from 'vue'
import type { SdFieldProps, SelectOption } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdRadioGroupPrimitive from '../primitives/SdRadioGroupPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
/* 设计态用 readonly+画布 mask，不用 disabled，避免默认选中被半透明盖住 */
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
/** EP：default | button | border */
const optionStyle = computed(() => {
  const s = String(props.node.props?.optionStyle ?? 'default')
  if (s === 'button' || s === 'border') return s
  return 'default'
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '单选框'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdRadioGroupPrimitive
      :model-value="modelValue as string"
      :options="options"
      :direction="direction"
      :colorful="colorful"
      :option-style="optionStyle"
      :disabled="isDisabled"
      :readonly="readonly"
      :name="node.code"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
