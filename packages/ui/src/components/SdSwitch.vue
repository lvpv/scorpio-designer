<script setup lang="ts">
/** 是/否 · 氚云开关文案 + EP Switch（可选 inline-prompt）· shadcn/Reka */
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
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()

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
const value = computed(() => Boolean(props.modelValue))
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '是/否'"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <SdSwitchPrimitive
      :model-value="value"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      :on-text="onText"
      :off-text="offText"
      :inline-prompt="inlinePrompt"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
