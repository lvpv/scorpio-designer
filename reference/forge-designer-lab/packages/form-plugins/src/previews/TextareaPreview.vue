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
  <n-input
    v-model:value="fieldValue"
    type="textarea"
    :placeholder="placeholder"
    :disabled="locked"
    :rows="field.props?.rows || 3"
  />
</template>
