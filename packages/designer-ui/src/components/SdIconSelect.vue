<script setup lang="ts">
/**
 * 图标选择 · 内置图标名字符串
 * props: icons / searchable / clearable / placeholder / required / readonly / disabled
 */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdIconSelectPrimitive from '../primitives/SdIconSelectPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const clearable = computed(() => props.node.props?.clearable !== false)
const searchable = computed(() => props.node.props?.searchable !== false)
const placeholder = computed(() =>
  String(props.node.props?.placeholder ?? '选择图标'),
)
const value = computed(() => String(props.modelValue ?? ''))
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '图标选择'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdIconSelectPrimitive
      :model-value="value"
      :icons="node.props?.icons"
      :placeholder="placeholder"
      :clearable="clearable"
      :searchable="searchable"
      :disabled="isDisabled"
      :readonly="(readonly && !isDisabled) || Boolean(preview)"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
