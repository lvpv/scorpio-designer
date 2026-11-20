<script setup lang="ts">
/**
 * 单行文本输入（官方 type: input）
 */
import type { SdFieldProps } from '../types'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = () => Boolean(props.node.props?.required)
const placeholder = () => String(props.node.props?.placeholder ?? '')
</script>

<template>
  <div class="sd-field">
    <label class="sd-field__label" :class="{ 'is-required': required() }">
      {{ node.label || '输入框' }}
    </label>
    <input
      class="sd-control"
      type="text"
      :value="String(modelValue ?? '')"
      :placeholder="placeholder()"
      :disabled="disabled || preview"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </div>
</template>
