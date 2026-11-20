<script setup>
import { computed } from 'vue'
import { usePreviewFieldValue } from './usePreviewFieldValue'
import { usePreviewOptions } from './usePreviewOptions'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { locked } = usePreviewFieldValue(props)
const { options } = usePreviewOptions(props)

const addressLevelHint = computed(() => {
  const level = Number(props.field.props?.level) || 3
  return ['请选择省', '请选择省/市', '请选择省/市/县', '请选择省/市/县/街道'][Math.min(3, Math.max(0, level - 1))]
})
</script>

<template>
  <div class="address">
    <n-select
      :options="options"
      :placeholder="addressLevelHint"
      :disabled="locked"
      clearable
    />
    <n-input
      v-if="field.props?.showDetail !== false"
      :disabled="locked"
      placeholder="详细地址"
    />
  </div>
</template>
