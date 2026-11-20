<script setup>
import { usePreviewFieldValue } from './usePreviewFieldValue'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { locked } = usePreviewFieldValue(props)
</script>

<template>
  <n-color-picker :disabled="locked" />
</template>
