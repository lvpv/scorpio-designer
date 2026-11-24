<script setup lang="ts">
/**
 * 下拉 = SdFieldLabel + SdSelectPrimitive（Reka）
 * 氚云 colorful · EP filterable / clearable / multiple / allowCreate
 */
import { computed } from 'vue'
import type { SdFieldProps, SelectOption } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdSelectPrimitive from '../primitives/SdSelectPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
}>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, false),
)
const readonly = computed(
  () => fieldReadonly(props.node) || Boolean(props.preview),
)
const options = computed<SelectOption[]>(() => {
  const raw = props.node.props?.options
  return Array.isArray(raw) ? (raw as SelectOption[]) : []
})
const placeholder = computed(() =>
  String(props.node.props?.placeholder ?? '请选择'),
)
const clearable = computed(() => props.node.props?.clearable !== false)
const filterable = computed(() => Boolean(props.node.props?.filterable))
const colorful = computed(() => Boolean(props.node.props?.colorful))
const multiple = computed(() => Boolean(props.node.props?.multiple))
const collapseTags = computed(() => Boolean(props.node.props?.collapseTags))
const allowCreate = computed(() => Boolean(props.node.props?.allowCreate))

const model = computed(() => {
  const v = props.modelValue
  if (multiple.value) {
    if (Array.isArray(v)) return v.map(String)
    if (v == null || v === '') return [] as string[]
    return [String(v)]
  }
  if (Array.isArray(v)) return String(v[0] ?? '')
  return v == null ? '' : String(v)
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '下拉选择'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdSelectPrimitive
      :model-value="model"
      :options="options"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly"
      :clearable="clearable"
      :filterable="filterable"
      :colorful="colorful"
      :multiple="multiple"
      :collapse-tags="collapseTags"
      :allow-create="allowCreate"
      @update:model-value="emit('update:modelValue', $event as any)"
    />
  </div>
</template>
