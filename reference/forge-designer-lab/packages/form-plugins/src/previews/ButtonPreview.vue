<script setup>
import { computed } from 'vue'
import { usePreviewFieldValue } from './usePreviewFieldValue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { locked } = usePreviewFieldValue(props)
const buttonType = computed(() => {
  const t = props.field.props?.buttonType || 'primary'
  if (t === 'default' || t === 'dashed')
    return 'default'
  return 'primary'
})
const buttonDashed = computed(() => props.field.props?.buttonType === 'dashed')
</script>

<template>
  <div class="btn-wrap">
    <n-button
      :type="buttonType"
      :dashed="buttonDashed"
      secondary
      :disabled="locked"
    >
      {{ field.props?.text || field.label || '按钮' }}
    </n-button>
  </div>
</template>
