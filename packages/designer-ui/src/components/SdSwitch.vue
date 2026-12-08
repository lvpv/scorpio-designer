<script setup lang="ts">
/** 是/否 · 氚云开关文案 + EP Switch（active/inactive 值可非布尔）· shadcn/Reka */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdSwitchPrimitive from '../primitives/SdSwitchPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const onText = computed(() =>
  String(
    props.node.props?.checkedText ??
      props.node.props?.onText ??
      props.node.props?.activeText ??
      '是',
  ),
)
const offText = computed(() =>
  String(
    props.node.props?.uncheckedText ??
      props.node.props?.offText ??
      props.node.props?.inactiveText ??
      '否',
  ),
)
const inlinePrompt = computed(() => Boolean(props.node.props?.inlinePrompt))

/** EP active-value / inactive-value；默认 true / false */
const activeValue = computed(() => {
  const v = props.node.props?.activeValue ?? props.node.props?.checkedValue
  return v === undefined ? true : v
})
const inactiveValue = computed(() => {
  const v = props.node.props?.inactiveValue ?? props.node.props?.uncheckedValue
  return v === undefined ? false : v
})

function sameValue(a: unknown, b: unknown) {
  if (Object.is(a, b)) return true
  if (a == null || b == null) return a === b
  return String(a) === String(b)
}

const checked = computed(() => sameValue(props.modelValue, activeValue.value))

function onUpdate(on: boolean) {
  emit('update:modelValue', on ? activeValue.value : inactiveValue.value)
}
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '是/否'"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <SdSwitchPrimitive
      :model-value="checked"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :on-text="onText"
      :off-text="offText"
      :inline-prompt="inlinePrompt"
      @update:model-value="onUpdate"
    />
  </div>
</template>
