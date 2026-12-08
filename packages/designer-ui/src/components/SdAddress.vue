<script setup lang="ts">
/**
 * 地址 · 氚云 address / regionTreeSelect + EP Cascader
 * level 1~4 占位文案对齐 lab AddressPreview
 */
import { computed } from 'vue'
import type { AddressValue, SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { DEFAULT_REGION_OPTIONS, type RegionNode } from '../regionData'
import SdFieldLabel from './SdFieldLabel.vue'
import SdCascaderPrimitive from '../primitives/SdCascaderPrimitive.vue'
import SdInputPrimitive from '../primitives/SdInputPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: AddressValue] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const showDetail = computed(() => props.node.props?.showDetail !== false)
const level = computed(() => {
  const n = Number(props.node.props?.level ?? 3)
  return Number.isFinite(n) && n >= 1 ? Math.min(4, Math.floor(n)) : 3
})
const placeholder = computed(() => {
  const hints = [
    '请选择省',
    '请选择省/市',
    '请选择省/市/县',
    '请选择省/市/县/街道',
  ]
  return hints[Math.min(3, Math.max(0, level.value - 1))]
})
const options = computed<RegionNode[]>(() => {
  const raw = props.node.props?.options
  return Array.isArray(raw) && raw.length
    ? (raw as RegionNode[])
    : DEFAULT_REGION_OPTIONS
})

const value = computed<AddressValue>(() => {
  const v = props.modelValue
  if (v && typeof v === 'object' && !Array.isArray(v)) return v as AddressValue
  if (Array.isArray(v)) return { region: v as string[], detail: '' }
  return { region: [], detail: '' }
})

function patch(partial: Partial<AddressValue>) {
  emit('update:modelValue', { ...value.value, ...partial })
}
</script>

<template>
  <div class="sd-field sd-address">
    <SdFieldLabel
      :label="node.label || '地址'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdCascaderPrimitive
      :model-value="value.region || []"
      :options="options"
      :level="level"
      :placeholder="placeholder"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :clearable="node.props?.clearable !== false"
      :filterable="node.props?.filterable !== false"
      :separator="String(node.props?.separator ?? ' / ')"
      :show-all-levels="node.props?.showAllLevels !== false"
      :check-strictly="Boolean(node.props?.checkStrictly)"
      @update:model-value="patch({ region: $event })"
    />
    <SdInputPrimitive
      v-if="showDetail"
      class="sd-address__detail"
      :model-value="value.detail || ''"
      placeholder="详细地址"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :clearable="true"
      @update:model-value="patch({ detail: $event })"
    />
  </div>
</template>
