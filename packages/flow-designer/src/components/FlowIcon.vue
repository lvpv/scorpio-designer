<script setup lang="ts">
/** @deprecated 请直接使用 `@scorpio/designer-ui` 的 SdIcon */
import { SdIcon } from '@scorpio/designer-ui'

withDefaults(
  defineProps<{ name: string; size?: number | string }>(),
  { size: 14 },
)
</script>

<template>
  <SdIcon :name="name" :size="size" />
</template>
