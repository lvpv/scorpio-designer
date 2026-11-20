<script setup lang="ts">
/** 日期（type: date） */
import type { SdFieldProps } from '../types'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = () => Boolean(props.node.props?.required)
</script>

<template>
  <div class="sd-field">
    <label class="sd-field__label" :class="{ 'is-required': required() }">
      {{ node.label || '日期' }}
    </label>
    <input
      class="sd-control"
      type="date"
      :value="String(modelValue ?? '')"
      :disabled="disabled || preview"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>
