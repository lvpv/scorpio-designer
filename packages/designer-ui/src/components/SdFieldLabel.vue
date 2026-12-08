<script setup lang="ts">
/**
 * 字段标题壳：主标题 + 可选 ⓘ 悬浮提示 + 副标题（对标氚云）
 * 必填星号在标题文字前（独立节点，避免窄列 overflow 裁切 ::before）
 */
import SdIcon from '../icons/SdIcon.vue'

defineProps<{
  label: string
  subtitle?: string
  tooltip?: string
  required?: boolean
}>()
</script>

<template>
  <div class="sd-field__label" :class="{ 'is-required': required }">
    <div class="sd-field__title-row">
      <span v-if="required" class="sd-field__required" aria-hidden="true">*</span>
      <span class="sd-field__main">{{ label }}</span>
      <span
        v-if="tooltip"
        class="sd-field__tip"
        tabindex="0"
        role="img"
        :aria-label="tooltip"
      >
        <SdIcon name="info" :size="14" class="sd-field__tip-icon" />
        <span class="sd-field__tip-pop">{{ tooltip }}</span>
      </span>
    </div>
    <span v-if="subtitle" class="sd-field__sub">{{ subtitle }}</span>
  </div>
</template>
