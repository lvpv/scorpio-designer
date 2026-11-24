<script setup lang="ts">
/**
 * shadcn Select · Reka SelectRoot（字段原语再组 Trigger/Content/Item）
 */
import { SelectRoot } from 'reka-ui'
import type { AcceptableValue } from 'reka-ui'

withDefaults(
  defineProps<{
    modelValue?: AcceptableValue | AcceptableValue[]
    open?: boolean
    disabled?: boolean
    name?: string
    required?: boolean
    /** EP / Reka：多选 */
    multiple?: boolean
  }>(),
  {
    modelValue: undefined,
    open: undefined,
    disabled: false,
    required: false,
    multiple: false,
  },
)

defineEmits<{
  'update:modelValue': [value: AcceptableValue]
  'update:open': [value: boolean]
}>()
</script>

<template>
  <SelectRoot
    class="sd-select"
    :model-value="modelValue == null || modelValue === '' ? undefined : modelValue"
    :open="open"
    :disabled="disabled"
    :name="name"
    :required="required"
    :multiple="multiple"
    @update:model-value="$emit('update:modelValue', $event)"
    @update:open="$emit('update:open', $event)"
  >
    <slot />
  </SelectRoot>
</template>
