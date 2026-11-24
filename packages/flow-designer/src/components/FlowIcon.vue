<script setup lang="ts">
/** @deprecated 请直接使用 `@scorpio/ui` 的 SdIcon */
import { SdIcon } from '@scorpio/ui'

withDefaults(
  defineProps<{ name: string; size?: number | string }>(),
  { size: 14 },
)
</script>

<template>
  <SdIcon :name="name" :size="size" />
</template>
