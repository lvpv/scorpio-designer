<script setup lang="ts">
/**
 * shadcn Popover · Reka PopoverRoot（Date 等浮层复用）
 */
import { PopoverRoot } from 'reka-ui'

withDefaults(
  defineProps<{
    open?: boolean
    defaultOpen?: boolean
  }>(),
  {
    open: undefined,
    defaultOpen: false,
  },
)

defineEmits<{
  'update:open': [value: boolean]
}>()
</script>

<template>
  <PopoverRoot
    :open="open"
    :default-open="defaultOpen"
    @update:open="$emit('update:open', $event)"
  >
    <slot />
  </PopoverRoot>
</template>
