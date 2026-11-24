<script setup lang="ts">
/**
 * shadcn Radio Group · Reka UI RadioGroupRoot（对标 shadcn-vue / Radix）
 * 样式走 --sd-*，不依赖 Tailwind。
 */
import { RadioGroupRoot } from 'reka-ui'
import type { AcceptableValue } from 'reka-ui'

withDefaults(
  defineProps<{
    modelValue?: AcceptableValue
    disabled?: boolean
    name?: string
    required?: boolean
    orientation?: 'horizontal' | 'vertical'
  }>(),
  {
    disabled: false,
    required: false,
    orientation: 'horizontal',
  },
)

defineEmits<{
  'update:modelValue': [value: AcceptableValue]
}>()
</script>

<template>
  <RadioGroupRoot
    class="sd-radio-group"
    :class="[`is-${orientation}`, { 'is-disabled': disabled }]"
    :model-value="modelValue"
    :disabled="disabled"
    :name="name"
    :required="required"
    :orientation="orientation"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <slot />
  </RadioGroupRoot>
</template>
