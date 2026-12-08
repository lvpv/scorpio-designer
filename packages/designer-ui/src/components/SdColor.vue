<script setup lang="ts">
/** 颜色 · 货架基础控件 · 复用 SdColorPicker */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { normalizeOptionColor } from '../optionColors'
import SdFieldLabel from './SdFieldLabel.vue'
import SdColorPicker from '../primitives/SdColorPicker.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string | undefined] }>()

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const value = computed(() => normalizeOptionColor(props.modelValue) || undefined)
const locked = computed(() => isDisabled.value || readonly.value)
</script>

<template>
  <div class="sd-field sd-color-field">
    <SdFieldLabel
      :label="node.label || '颜色'"
      :subtitle="subtitle"
      :tooltip="tooltip"
    />
    <div class="sd-color-field__body">
      <SdColorPicker
        size="md"
        :model-value="value"
        :disabled="locked"
        @update:model-value="emit('update:modelValue', $event)"
      />
      <span class="sd-color-field__hex" :class="{ 'is-empty': !value }">
        {{ value || '未选择' }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.sd-color-field__body {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-height: var(--sd-control-height, 32px);
}

.sd-color-field__hex {
  font-size: var(--sd-font-size-sm, 13px);
  color: var(--sd-color-fg);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

.sd-color-field__hex.is-empty {
  color: var(--sd-color-muted, #8f959e);
}
</style>
