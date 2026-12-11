<script setup lang="ts">
/**
 * 全局唯一图标入口（Lucide 风格节点 · 源码进仓 · currentColor）
 */
import { computed } from 'vue'
import { resolveIcon } from './registry'

const props = withDefaults(
  defineProps<{
    name: string
    size?: number | string
    /** 覆盖 --sd-icon-stroke；默认读 CSS 变量 */
    strokeWidth?: number | string
  }>(),
  { size: 16 },
)

const nodes = computed(() => resolveIcon(props.name))
const stroke = computed(
  () => props.strokeWidth ?? 'var(--sd-icon-stroke, 1.75)',
)
</script>

<template>
  <svg
    class="sd-icon"
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="stroke"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <component
      :is="tag"
      v-for="([tag, attrs], i) in nodes"
      :key="i"
      v-bind="attrs"
    />
  </svg>
</template>

<style>
.sd-icon {
  display: block;
  flex: none;
  /* 全局默认深色；语义场景由父级强制 inherit */
  color: var(--sd-color-icon, #1f1f1f);
  vertical-align: middle;
}

/* 按钮/控件内图标跟随父级色（含 hover / 主色 / 危险 / 反白） */
.sd-checkbox__control .sd-icon,
.sd-checkbox__indicator .sd-icon,
.sd-radio__control .sd-icon,
.sd-btn .sd-icon,
.sd-md-editor__btn .sd-icon,
.sd-affix-btn .sd-icon,
.sd-number__btn .sd-icon,
.sd-field__tip .sd-icon,
.sd-group-title__toggle .sd-icon,
.sd-designer__tool .sd-icon,
.sd-canvas-field__tools button .sd-icon,
.sd-options__icon-btn .sd-icon,
.sd-shelf__glyph .sd-icon,
.sd-shelf__search-icon.sd-icon,
.sd-select__option .sd-icon,
.sd-select__tag-remove .sd-icon,
.sd-icon-select__value .sd-icon,
.sd-icon-select__cell .sd-icon,
.sd-icon-select__clear .sd-icon,
.sd-icon-select__search .sd-icon,
.sd-rate__icon .sd-icon,
.sd-system-select__chevron.sd-icon,
.sd-system-dept-tag .sd-icon,
.sd-system-box__edit .sd-icon,
.sd-org-select__suffix .sd-icon,
.sd-org-chip__x .sd-icon,
.sd-org-dept-ico .sd-icon,
.sd-org-panel__tick .sd-icon,
.sd-org-tree__caret .sd-icon,
.sd-cascader__arrow.sd-icon,
.sd-upload-thumb__actions .sd-icon,
.sd-upload-lightbox .sd-icon,
.sd-upload__strip-plus .sd-icon,
/* 子表 Runtime / 抽屉工具条 */
.st-btn .sd-icon,
.st-icon-btn .sd-icon,
.st-link .sd-icon,
.st-drawer__close .sd-icon,
.st-runtime__title .sd-icon,
.is-danger .sd-icon {
  color: inherit;
}
</style>
