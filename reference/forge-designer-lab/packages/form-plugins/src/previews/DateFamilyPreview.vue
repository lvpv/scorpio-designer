<script setup>
import { computed } from 'vue'
import { usePreviewFieldValue } from './usePreviewFieldValue'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { key, locked, fieldValue, selectPlaceholder } = usePreviewFieldValue(props)

const dateType = computed(() => {
  const k = key.value
  if (k === 'datetime') return 'datetime'
  if (k === 'daterange') return 'daterange'
  if (k === 'datetimerange') return 'datetimerange'
  if (k === 'month') return 'month'
  if (k === 'year') return 'year'
  return 'date'
})

const ph = computed(() => {
  if (props.field.props?.defaultToday && key.value === 'date')
    return '默认当天'
  return selectPlaceholder.value
})
</script>

<template>
  <n-date-picker
    v-model:value="fieldValue"
    :type="dateType"
    :disabled="locked"
    :placeholder="ph"
    clearable
  />
</template>
