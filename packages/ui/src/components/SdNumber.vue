<script setup lang="ts">
/** 数字输入（type: number） */
import type { SdFieldProps } from '../types'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: number | null] }>()

const required = () => Boolean(props.node.props?.required)

function onInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value
  emit('update:modelValue', raw === '' ? null : Number(raw))
}
</script>

<template>
  <div class="sd-field">
    <label class="sd-field__label" :class="{ 'is-required': required() }">
      {{ node.label || '数字' }}
    </label>
    <input
      class="sd-control"
      type="number"
      :value="modelValue == null ? '' : String(modelValue)"
      :disabled="disabled || preview"
      @input="onInput"
    />
  </div>
</template>
