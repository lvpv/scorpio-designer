<script setup lang="ts">
/**
 * Radio Group 字段原语
 * - 无障碍：shadcn / Reka RadioGroup
 * - 产品：氚云单选（direction / colorful 色块标签）+ EP Radio Group
 */
import { computed } from 'vue'
import type { SelectOption } from '../types'
import { optionTagTextColor } from '../optionColors'
import { RadioGroup, RadioGroupItem } from '../shadcn'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | boolean | null
    options?: SelectOption[]
    disabled?: boolean
    readonly?: boolean
    /** 氚云 / EP：horizontal | vertical */
    direction?: 'horizontal' | 'vertical'
    /** 氚云：选项标签彩色底 */
    colorful?: boolean
    /** EP：default 圆点 | button 按钮组 | border 描边块 */
    optionStyle?: 'default' | 'button' | 'border'
    name?: string
  }>(),
  {
    modelValue: '',
    options: () => [],
    disabled: false,
    readonly: false,
    direction: 'horizontal',
    colorful: false,
    optionStyle: 'default',
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const locked = computed(() => props.disabled || props.readonly)
const orientation = computed(() =>
  props.direction === 'vertical' ? 'vertical' : 'horizontal',
)

function onUpdate(v: unknown) {
  if (locked.value) return
  const next = String(v ?? '')
  emit('update:modelValue', next)
  emit('change', next)
}

/** 只读不打 disabled，避免半透明盖住默认选中态 */
const nativeDisabled = computed(() => props.disabled)

function optColor(opt: SelectOption) {
  return opt.color || '#FFDFDF'
}

function badgeStyle(opt: SelectOption) {
  const bg = optColor(opt)
  return {
    background: bg,
    color: optionTagTextColor(bg),
  }
}
</script>

<template>
  <RadioGroup
    :model-value="modelValue == null || modelValue === '' ? undefined : String(modelValue)"
    :disabled="nativeDisabled"
    :name="name"
    :orientation="orientation"
    :class="{
      'is-readonly': readonly && !disabled,
      'is-button': optionStyle === 'button',
      'is-border': optionStyle === 'border',
    }"
    @update:model-value="onUpdate"
  >
    <label
      v-for="(opt, i) in options"
      :key="`${String(opt.value)}-${i}`"
      class="sd-choice-opt"
      :class="{ 'is-colorful': colorful }"
    >
      <RadioGroupItem :value="String(opt.value)" :disabled="nativeDisabled">
        <span
          class="sd-choice-opt__label"
          :class="{ 'is-badge': colorful }"
          :style="colorful ? badgeStyle(opt) : undefined"
        >
          {{ opt.label }}
        </span>
      </RadioGroupItem>
    </label>
  </RadioGroup>
</template>
