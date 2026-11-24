<script setup lang="ts">
/**
 * 壳层裸文本框：单行 → SdInputPrimitive；多行 → SdTextareaPrimitive
 */
import SdInputPrimitive from './SdInputPrimitive.vue'
import SdTextareaPrimitive from './SdTextareaPrimitive.vue'

withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: 'text' | 'number' | 'password' | 'search'
    placeholder?: string
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    multiline?: boolean
    rows?: number
  }>(),
  {
    modelValue: '',
    type: 'text',
    placeholder: '',
    disabled: false,
    size: 'md',
    multiline: false,
    rows: 3,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
  blur: [event: FocusEvent]
}>()
</script>

<template>
  <SdTextareaPrimitive
    v-if="multiline"
    class="sd-input--area"
    :class="[`sd-input--${size}`]"
    :model-value="String(modelValue ?? '')"
    :placeholder="placeholder"
    :disabled="disabled"
    :rows="rows"
    @update:model-value="emit('update:modelValue', $event)"
    @change="emit('change', $event)"
    @blur="emit('blur', $event)"
  />
  <SdInputPrimitive
    v-else
    :model-value="modelValue"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :size="size === 'lg' ? 'lg' : size"
    @update:model-value="emit('update:modelValue', $event)"
    @change="emit('change', $event)"
    @blur="emit('blur', $event)"
  />
</template>

<style>
.sd-input--area {
  height: auto !important;
  min-height: 64px;
}
.sd-input--area.sd-input--sm {
  min-height: 56px;
  font-size: var(--sd-font-size-xs);
}
</style>
