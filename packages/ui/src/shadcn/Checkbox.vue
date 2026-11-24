<script setup lang="ts">
/**
 * shadcn Checkbox · Reka CheckboxRoot + Indicator（单值或组内项）
 */
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui'
import type { AcceptableValue } from 'reka-ui'
import SdIcon from '../icons/SdIcon.vue'

withDefaults(
  defineProps<{
    /** 组内用：选项值；单用：可不传，靠 true/false */
    value?: AcceptableValue
    modelValue?: boolean | 'indeterminate' | null
    disabled?: boolean
    id?: string
    name?: string
  }>(),
  {
    disabled: false,
  },
)

defineEmits<{
  'update:modelValue': [value: boolean | 'indeterminate']
}>()
</script>

<template>
  <CheckboxRoot
    class="sd-checkbox"
    :class="{ 'is-disabled': disabled }"
    :value="value"
    :model-value="modelValue"
    :disabled="disabled"
    :id="id"
    :name="name"
    @update:model-value="$emit('update:modelValue', $event as boolean | 'indeterminate')"
  >
    <span class="sd-checkbox__control" aria-hidden="true">
      <CheckboxIndicator class="sd-checkbox__indicator">
        <SdIcon name="check" :size="12" />
      </CheckboxIndicator>
    </span>
    <span v-if="$slots.default" class="sd-checkbox__label">
      <slot />
    </span>
  </CheckboxRoot>
</template>
