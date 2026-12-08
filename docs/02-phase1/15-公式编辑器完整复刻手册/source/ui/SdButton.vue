<script setup lang="ts">
/**
 * shadcn 思路基础按钮：源码内置、靠 --sd-* 换肤，无第三方依赖。
 */
withDefaults(
  defineProps<{
    variant?: 'default' | 'outline' | 'ghost' | 'destructive'
    size?: 'sm' | 'md'
    type?: 'button' | 'submit' | 'reset'
    disabled?: boolean
  }>(),
  {
    variant: 'default',
    size: 'md',
    type: 'button',
    disabled: false,
  },
)
</script>

<template>
  <button
    class="sd-btn"
    :class="[`sd-btn--${variant}`, `sd-btn--${size}`]"
    :type="type"
    :disabled="disabled"
  >
    <slot />
  </button>
</template>

<style scoped>
/* 复刻包：全部带硬编码 fallback，不依赖宿主 --sd-* 主题也可显示 */
.sd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  border-radius: 4px;
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
  border: 1px solid transparent;
  line-height: 1.2;
  white-space: nowrap;
  transition: all 140ms ease;
}
.sd-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sd-btn--sm {
  height: 28px;
  padding: 0 10px;
  font-size: 12px;
}
.sd-btn--md {
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
}
.sd-btn--default {
  background: #107fff;
  border-color: #107fff;
  color: #fff;
}
.sd-btn--default:hover:not(:disabled) {
  background: #0b6fe0;
  border-color: #0b6fe0;
}
.sd-btn--default:active:not(:disabled) {
  background: #095fc0;
  border-color: #095fc0;
}
.sd-btn--outline {
  background: #fff;
  border-color: #dfdfdf;
  color: #1f1f1f;
}
.sd-btn--outline:hover:not(:disabled) {
  border-color: #bfbfbf;
  background: #fafafa;
}
.sd-btn--ghost {
  background: transparent;
  color: #6d6d6d;
}
.sd-btn--ghost:hover:not(:disabled) {
  color: #1f1f1f;
  background: #f5f5f5;
}
.sd-btn--destructive {
  background: #ff5f5f;
  border-color: #ff5f5f;
  color: #fff;
}
.sd-btn--destructive:hover:not(:disabled) {
  background: #e43b36;
  border-color: #e43b36;
}
</style>
