<script setup lang="ts">
/**
 * 表单项 / 属性面板标签
 * 属性/表单项标题：纯黑；muted 仅用于提示文案
 */
import SdIcon from '../icons/SdIcon.vue'

withDefaults(
  defineProps<{
    required?: boolean
    forId?: string
    /** 悬停 ⓘ 提示（对标氚云属性面板） */
    tip?: string
    muted?: boolean
  }>(),
  {
    required: false,
    tip: '',
    muted: false,
  },
)
</script>

<template>
  <label
    class="sd-label"
    :class="{ 'is-required': required, 'is-muted': muted }"
    :for="forId"
  >
    <span class="sd-label__text">
      <slot />
    </span>
    <span
      v-if="tip"
      class="sd-label__tip"
      :title="tip"
      tabindex="0"
      role="img"
      :aria-label="tip"
      @click.stop.prevent
    >
      <SdIcon name="info" :size="13" />
    </span>
  </label>
</template>

<style scoped>
.sd-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 100%;
  color: var(--sd-color-label, #000000);
  font-family: var(--sd-font-family, system-ui);
  font-size: var(--sd-font-size-sm, 13px);
  font-weight: 560;
  line-height: 1.4;
}
.sd-label.is-muted {
  color: var(--sd-color-muted, #8f959e);
  font-size: var(--sd-font-size-xs, 12px);
  font-weight: 400;
}
.sd-label.is-required .sd-label__text::before {
  content: '*';
  margin-right: 2px;
  color: var(--sd-color-danger, #f54a45);
  font-weight: 560;
}
.sd-label__text {
  min-width: 0;
}
.sd-label__tip {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: var(--sd-color-muted, #8f959e);
  cursor: pointer;
  border-radius: 50%;
}
.sd-label__tip:hover,
.sd-label__tip:focus-visible {
  color: var(--sd-color-secondary, #646a73);
  outline: none;
}
</style>
