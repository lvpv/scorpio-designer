<script setup>
import { usePreviewFieldValue } from './usePreviewFieldValue'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { locked, placeholder, fieldValue } = usePreviewFieldValue(props)
</script>

<template>
  <n-input-number
    v-model:value="fieldValue"
    :placeholder="placeholder"
    :disabled="locked"
    :min="field.props?.min"
    :max="field.props?.max"
    :precision="field.props?.precision ?? undefined"
    show-button
  />
</template>
