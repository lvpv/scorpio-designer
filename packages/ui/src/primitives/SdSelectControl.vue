<script setup lang="ts">
/**
 * 属性面板 / 壳层下拉
 * - 必须走 `options`（Reka Select 不吃原生 `<option>` 插槽）
 * - 兼容旧用法：若仍塞了 `<option>`，启动时解析进 options
 */
import { computed, onMounted, ref, useSlots, type VNode } from 'vue'
import type { SelectOption } from '../types'
import SdSelectPrimitive from './SdSelectPrimitive.vue'

const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    options?: SelectOption[]
    disabled?: boolean
    size?: 'sm' | 'md' | 'lg'
    placeholder?: string
    clearable?: boolean
  }>(),
  {
    modelValue: '',
    options: () => [],
    disabled: false,
    size: 'md',
    placeholder: '',
    clearable: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  change: [value: string]
}>()

const slots = useSlots()
const slotOptions = ref<SelectOption[]>([])

function walkOptions(nodes: VNode[] | undefined, acc: SelectOption[]) {
  if (!nodes) return
  for (const n of nodes) {
    if (!n) continue
    const kids = n.children
    if (Array.isArray(kids)) walkOptions(kids as VNode[], acc)
    const t = n.type
    if (t === 'option' || (typeof t === 'object' && t && (t as { name?: string }).name === 'option')) {
      const p = (n.props ?? {}) as Record<string, unknown>
      const value = p.value != null ? String(p.value) : ''
      let label = value
      if (typeof kids === 'string') label = kids
      else if (Array.isArray(kids)) {
        label = kids
          .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
          .join('')
          .trim() || value
      }
      acc.push({ value, label })
    }
  }
}

onMounted(() => {
  if (props.options.length) return
  const acc: SelectOption[] = []
  walkOptions(slots.default?.() as VNode[] | undefined, acc)
  slotOptions.value = acc
})

const resolvedOptions = computed(() =>
  props.options.length ? props.options : slotOptions.value,
)

function onUpdate(v: string | string[]) {
  const next = Array.isArray(v) ? String(v[0] ?? '') : String(v ?? '')
  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <SdSelectPrimitive
    :model-value="modelValue"
    :options="resolvedOptions"
    :disabled="disabled"
    :size="size"
    :placeholder="placeholder"
    :clearable="clearable"
    @update:model-value="onUpdate"
    @change="emit('change', $event)"
  />
</template>
