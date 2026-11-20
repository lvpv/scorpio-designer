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
    :placeholder="placeholder"
    :disabled="locked"
    clearable
  >
    <template v-if="field.props?.scanInput" #suffix>
      <span class="affix">扫码</span>
    </template>
  </n-input>
</template>

<style scoped>
.affix {
  color: var(--text-tertiary);
  font-size: 12px;
}
</style>
