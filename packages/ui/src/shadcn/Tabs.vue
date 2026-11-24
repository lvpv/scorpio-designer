<script setup lang="ts">
/**
 * shadcn Tabs · Reka TabsRoot（SdTabsPrimitive 再组 List/Trigger/Content）
 */
import { TabsRoot } from 'reka-ui'

withDefaults(
  defineProps<{
    modelValue?: string | number
    orientation?: 'horizontal' | 'vertical'
    activationMode?: 'automatic' | 'manual'
  }>(),
  {
    modelValue: undefined,
    orientation: 'horizontal',
    activationMode: 'automatic',
  },
)

defineEmits<{
  'update:modelValue': [value: string | number]
}>()
</script>

<template>
  <TabsRoot
    class="sd-tabs-root"
    :model-value="modelValue"
    :orientation="orientation"
    :activation-mode="activationMode"
    @update:model-value="$emit('update:modelValue', $event as string | number)"
  >
    <slot />
  </TabsRoot>
</template>
