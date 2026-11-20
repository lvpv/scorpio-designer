<script setup lang="ts">
/** 下拉选择（type: select） */
import { computed } from 'vue'
import type { SdFieldProps, SelectOption } from '../types'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = () => Boolean(props.node.props?.required)
const options = computed<SelectOption[]>(() => {
  const raw = props.node.props?.options
  return Array.isArray(raw) ? (raw as SelectOption[]) : []
})
</script>

<template>
  <div class="sd-field">
    <label class="sd-field__label" :class="{ 'is-required': required() }">
      {{ node.label || '下拉' }}
    </label>
    <select
      class="sd-control"
      :value="String(modelValue ?? '')"
      :disabled="disabled || preview"
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option value="" disabled>请选择</option>
      <option v-for="opt in options" :key="String(opt.value)" :value="String(opt.value)">
        {{ opt.label }}
      </option>
    </select>
  </div>
</template>
