<script setup lang="ts">
/**
 * 评分 · 对标钉钉 Rate
 * props: max / allowHalf / clearable / showScore / icon / category / required / readonly / disabled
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
import SdRatePrimitive from '../primitives/SdRatePrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))

const max = computed(() => {
  const n = Number(props.node.props?.max)
  return Number.isFinite(n) && n > 0 ? n : 5
})
const allowHalf = computed(() => Boolean(props.node.props?.allowHalf))
const clearable = computed(() => props.node.props?.clearable !== false)
const showScore = computed(() => Boolean(props.node.props?.showScore))
const icon = computed(() => {
  const raw = String(props.node.props?.icon ?? 'star').trim()
  return raw || 'star'
})
const category = computed(() => String(props.node.props?.category ?? ''))

const value = computed(() => {
  const n = Number(props.modelValue)
  return Number.isFinite(n) ? n : 0
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '评分'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdRatePrimitive
      :model-value="value"
      :max="max"
      :allow-half="allowHalf"
      :clearable="clearable"
      :show-score="showScore"
      :icon="icon"
      :category="category"
      :disabled="isDisabled"
      :readonly="(readonly && !isDisabled) || Boolean(preview)"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
