<script setup lang="ts">
/**
 * 壳层单复选（属性面板等）· shadcn / Reka Checkbox
 */
import { Checkbox } from '../shadcn'

withDefaults(
  defineProps<{
    modelValue?: boolean
    disabled?: boolean
    label?: string
  }>(),
  {
    modelValue: false,
    disabled: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()
</script>

<template>
  <Checkbox
    :model-value="modelValue"
    :disabled="disabled"
    @update:model-value="emit('update:modelValue', $event === true)"
  >
    <slot>{{ label }}</slot>
  </Checkbox>
</template>
