<script setup lang="ts">
/** 开关（type: switch） */
import type { SdFieldProps } from '../types'

defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<template>
  <div class="sd-field">
    <label class="sd-field__label">{{ node.label || '开关' }}</label>
    <label class="sd-switch">
      <input
        type="checkbox"
        :checked="Boolean(modelValue)"
        :disabled="disabled || preview"
        @change="emit('update:modelValue', ($event.target as HTMLInputElement).checked)"
      />
      <span>{{ modelValue ? '开' : '关' }}</span>
    </label>
  </div>
</template>
