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

const { key, locked, fieldValue, selectPlaceholder } = usePreviewFieldValue(props)
const { options } = usePreviewOptions(props)
const verticalOpts = computed(() => props.field.props?.direction === 'vertical')
const isCheckbox = computed(() => key.value === 'checkbox')
</script>

<template>
  <n-select
    v-if="compact"
    :placeholder="selectPlaceholder"
    :options="options"
    :disabled="locked"
    :consistent-menu-width="false"
  />
  <n-checkbox-group v-else-if="isCheckbox" :disabled="locked">
    <n-space :vertical="verticalOpts">
      <label v-for="item in options" :key="String(item.value)" class="opt">
        <span
          v-if="field.props?.colorful"
          class="dot"
          :style="{ background: item.color || '#2D7BFF' }"
        />
        <n-checkbox :value="item.value" :label="item.label" />
      </label>
    </n-space>
  </n-checkbox-group>
  <n-radio-group
    v-else
    v-model:value="fieldValue"
    :disabled="locked"
    :name="field.id"
  >
    <n-space :vertical="verticalOpts">
      <label v-for="item in options" :key="String(item.value)" class="opt">
        <span
          v-if="field.props?.colorful"
          class="dot"
          :style="{ background: item.color || '#2D7BFF' }"
        />
        <n-radio :value="item.value" :label="item.label" />
      </label>
    </n-space>
  </n-radio-group>
</template>
