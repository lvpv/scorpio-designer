<script setup lang="ts">
/**
 * 级联选择 · props.options 树；值 string[]
 */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import type { RegionNode } from '../regionData'
import SdFieldLabel from './SdFieldLabel.vue'
import SdCascaderPrimitive from '../primitives/SdCascaderPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node) || Boolean(props.preview))
const options = computed<RegionNode[]>(() => {
  const raw = props.node.props?.options
  return Array.isArray(raw) ? (raw as RegionNode[]) : []
})
const level = computed(() => {
  const n = Number(props.node.props?.level ?? 3)
  return Number.isFinite(n) && n >= 1 ? Math.min(6, Math.floor(n)) : 3
})
const model = computed(() => {
  const v = props.modelValue
  if (Array.isArray(v)) return v.map(String)
  if (v == null || v === '') return [] as string[]
  return [String(v)]
})
</script>

<template>
  <div class="sd-field sd-cascader">
    <SdFieldLabel
      :label="node.label || '级联选择'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdCascaderPrimitive
      :model-value="model"
      :options="options"
      :level="level"
      :placeholder="String(node.props?.placeholder ?? '请选择')"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :clearable="node.props?.clearable !== false"
      :filterable="node.props?.filterable !== false"
      :separator="String(node.props?.separator ?? ' / ')"
      :show-all-levels="node.props?.showAllLevels !== false"
      :check-strictly="Boolean(node.props?.checkStrictly)"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <p v-if="!options.length && !readonly" class="sd-cascader__hint">
      请在属性面板配置选项（options）
    </p>
  </div>
</template>

<style scoped>
.sd-cascader__hint {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
</style>
