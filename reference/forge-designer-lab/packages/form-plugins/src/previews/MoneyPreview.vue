<script setup>
import { computed } from 'vue'
import { usePreviewFieldValue } from './usePreviewFieldValue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { locked, placeholder } = usePreviewFieldValue(props)
const moneyPrefix = computed(() => props.field.props?.currencySymbol || '¥')
</script>

<template>
  <div class="money-wrap">
    <div class="money-row">
      <span class="money-prefix">{{ moneyPrefix }}</span>
      <n-input-number
        :placeholder="placeholder"
        :disabled="locked"
        :min="field.props?.min"
        :max="field.props?.max"
        :precision="field.props?.precision ?? 2"
        :show-button="false"
      />
    </div>
    <div v-if="field.props?.showChinese" class="hint under">大写金额预览</div>
  </div>
</template>
