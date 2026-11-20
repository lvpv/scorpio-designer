<script setup>
import { computed } from 'vue'
import { usePreviewFieldValue } from './usePreviewFieldValue'
import { usePreviewOptions } from './usePreviewOptions'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { key, locked, fieldValue, selectPlaceholder } = usePreviewFieldValue(props)
const { options } = usePreviewOptions(props)
const multiple = computed(() => key.value === 'transfer' || key.value === 'recordSelector')
</script>

<template>
  <n-select
    v-model:value="fieldValue"
    :options="options"
    :placeholder="selectPlaceholder"
    :disabled="locked"
    :multiple="multiple"
    clearable
  />
</template>
