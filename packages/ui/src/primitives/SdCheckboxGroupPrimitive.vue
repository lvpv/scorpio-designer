<script setup lang="ts">
/**
 * Checkbox Group 字段原语
 * - 无障碍：shadcn / Reka CheckboxGroup
 * - 产品：氚云复选（direction / colorful 色块标签）+ EP Checkbox Group
 */
import { computed } from 'vue'
import type { SelectOption } from '../types'
import { optionTagTextColor } from '../optionColors'
import { Checkbox, CheckboxGroup } from '../shadcn'

const props = withDefaults(
  defineProps<{
    modelValue?: Array<string | number | boolean> | null
    options?: SelectOption[]
    disabled?: boolean
    readonly?: boolean
    direction?: 'horizontal' | 'vertical'
    colorful?: boolean
    name?: string
  }>(),
  {
    modelValue: () => [],
    options: () => [],
    disabled: false,
    readonly: false,
    direction: 'horizontal',
    colorful: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string[]]
  change: [value: string[]]
}>()

const locked = computed(() => props.disabled || props.readonly)
const nativeDisabled = computed(() => props.disabled)
const orientation = computed(() =>
  props.direction === 'vertical' ? 'vertical' : 'horizontal',
)
const selected = computed(() => {
  const raw = props.modelValue
  if (!Array.isArray(raw)) return [] as string[]
  return raw.map((v) => String(v))
})

function onUpdate(v: unknown[]) {
  if (locked.value) return
  const next = (v || []).map((x) => String(x))
  emit('update:modelValue', next)
  emit('change', next)
}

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
  <CheckboxGroup
    :model-value="selected"
    :disabled="nativeDisabled"
    :name="name"
    :orientation="orientation"
    :class="{ 'is-readonly': readonly && !disabled }"
    @update:model-value="onUpdate"
  >
    <label
      v-for="(opt, i) in options"
      :key="`${String(opt.value)}-${i}`"
      class="sd-choice-opt"
      :class="{ 'is-colorful': colorful }"
    >
      <Checkbox :value="String(opt.value)" :disabled="nativeDisabled">
        <span
          class="sd-choice-opt__label"
          :class="{ 'is-badge': colorful }"
          :style="colorful ? badgeStyle(opt) : undefined"
        >
          {{ opt.label }}
        </span>
      </Checkbox>
    </label>
  </CheckboxGroup>
</template>
