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
  <n-slider
    :disabled="locked"
    :min="field.props?.min ?? 0"
    :max="field.props?.max ?? 100"
  />
</template>
