<script setup>
import { usePreviewFieldValue } from './usePreviewFieldValue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { locked } = usePreviewFieldValue(props)
</script>

<template>
  <div class="switch-row">
    <n-switch :disabled="locked" />
    <span>{{ field.props?.checkedText || '是' }} / {{ field.props?.uncheckedText || '否' }}</span>
  </div>
</template>
