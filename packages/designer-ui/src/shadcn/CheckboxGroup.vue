<script setup lang="ts">
/**
 * shadcn Checkbox Group · Reka CheckboxGroupRoot
 */
import { CheckboxGroupRoot } from 'reka-ui'
import type { AcceptableValue } from 'reka-ui'

withDefaults(
  defineProps<{
    modelValue?: AcceptableValue[]
    disabled?: boolean
    name?: string
    orientation?: 'horizontal' | 'vertical'
    max?: number | null
  }>(),
  {
    modelValue: () => [],
    disabled: false,
    orientation: 'horizontal',
    max: null,
  },
)

defineEmits<{
  'update:modelValue': [value: AcceptableValue[]]
}>()
</script>

<template>
  <CheckboxGroupRoot
    class="sd-check-group"
    :class="[`is-${orientation}`, { 'is-disabled': disabled }]"
    :model-value="modelValue"
    :disabled="disabled"
    :name="name"
    :orientation="orientation"
    :max="max"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <slot />
  </CheckboxGroupRoot>
</template>
