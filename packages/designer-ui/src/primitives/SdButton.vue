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
.sd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--sd-space-1);
  border-radius: var(--sd-radius-xs);
  font-family: var(--sd-font-family);
  font-weight: var(--sd-font-weight-medium);
  cursor: pointer;
  border: 1px solid transparent;
  line-height: 1.2;
  white-space: nowrap;
  transition:
    background var(--sd-duration, 140ms) var(--sd-ease),
    border-color var(--sd-duration, 140ms) var(--sd-ease),
    color var(--sd-duration, 140ms) var(--sd-ease),
    box-shadow var(--sd-duration, 140ms) var(--sd-ease),
    opacity var(--sd-duration, 140ms) var(--sd-ease);
}
.sd-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sd-btn--sm {
  height: var(--sd-control-height-sm, 28px);
  padding: 0 10px;
  font-size: var(--sd-font-size-xs, 12px);
}
.sd-btn--md {
  height: var(--sd-control-height);
  padding: 0 12px;
  font-size: var(--sd-font-size-sm, 13px);
}
.sd-btn--default {
  background: var(--sd-comp-Button-color-primary, var(--sd-color-primary));
  border-color: var(--sd-comp-Button-color-primary, var(--sd-color-primary));
  color: var(--sd-comp-Button-color-primary-fg, var(--sd-color-primary-fg, #fff));
  box-shadow: var(--sd-shadow-xs);
}
.sd-btn--default:hover:not(:disabled) {
  background: var(--sd-comp-Button-color-primary-hover, var(--sd-color-primary-hover));
  border-color: var(--sd-comp-Button-color-primary-hover, var(--sd-color-primary-hover));
}
.sd-btn--default:active:not(:disabled) {
  background: var(--sd-comp-Button-color-primary-active, var(--sd-color-primary-active));
  border-color: var(--sd-comp-Button-color-primary-active, var(--sd-color-primary-active));
}
.sd-btn--outline {
  background: var(--sd-color-bg);
  border-color: var(--sd-color-border);
  color: var(--sd-color-fg);
}
.sd-btn--outline:hover:not(:disabled) {
  border-color: var(--sd-color-border-strong);
  background: var(--sd-color-surface);
}
.sd-btn--ghost {
  background: transparent;
  color: var(--sd-color-secondary);
}
.sd-btn--ghost:hover:not(:disabled) {
  color: var(--sd-color-fg);
  background: var(--sd-color-hover);
}
.sd-btn--destructive {
  background: var(--sd-color-danger);
  border-color: var(--sd-color-danger);
  color: #fff;
}
.sd-btn--destructive:hover:not(:disabled) {
  background: var(--sd-color-danger-hover, #e43b36);
  border-color: var(--sd-color-danger-hover, #e43b36);
}
</style>
