<script setup>
import { usePreviewFieldValue } from './usePreviewFieldValue'
import { usePreviewOptions } from './usePreviewOptions'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { selectPlaceholder } = usePreviewFieldValue(props)
const { options } = usePreviewOptions(props)
</script>

<template>
  <n-select
    :options="options"
    :placeholder="selectPlaceholder"
    disabled
    clearable
  />
</template>
