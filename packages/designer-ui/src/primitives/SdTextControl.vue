<script setup lang="ts">
/**
 * 壳层裸文本框：单行 → SdInputPrimitive；多行 → SdTextareaPrimitive
 *
 * 注意：multiline 不要套 sd-input--sm（那是单行 32px 高），
 * 否则属性面板会把多行框锁死，原生 resize 只见角标不见长高。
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
    /** 多行默认关闭清除，避免属性面板多余图标 */
    clearable?: boolean
  }>(),
  {
    modelValue: '',
    type: 'text',
    placeholder: '',
    disabled: false,
    size: 'md',
    multiline: false,
    rows: 3,
    clearable: false,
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
    class="sd-text-control sd-text-control--multiline"
    :model-value="String(modelValue ?? '')"
    :placeholder="placeholder"
    :disabled="disabled"
    :rows="rows"
    :clearable="clearable"
    resize="vertical"
    @update:model-value="emit('update:modelValue', $event)"
    @change="emit('change', $event)"
    @blur="emit('blur', $event)"
  />
  <SdInputPrimitive
    v-else
    class="sd-text-control"
    :class="[`sd-input--${size}`]"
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
