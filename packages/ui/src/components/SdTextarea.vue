<script setup lang="ts">
/** 多行文本（type: textarea） */
import type { SdFieldProps } from '../types'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = () => Boolean(props.node.props?.required)
const placeholder = () => String(props.node.props?.placeholder ?? '')
</script>

<template>
  <div class="sd-field">
    <label class="sd-field__label" :class="{ 'is-required': required() }">
      {{ node.label || '多行文本' }}
    </label>
    <textarea
      class="sd-control"
      :value="String(modelValue ?? '')"
      :placeholder="placeholder()"
      :disabled="disabled || preview"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
  </div>
</template>
