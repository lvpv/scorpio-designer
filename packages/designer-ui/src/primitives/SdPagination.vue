<script setup lang="ts">
/**
 * 分页 · 视觉对齐氚云 / API 贴近 Element Plus
 * layout 固定：total · prev · pager · next · sizes
 */
import { computed } from 'vue'
import SdIcon from '../icons/SdIcon.vue'

const props = withDefaults(
  defineProps<{
    page?: number
    pageSize?: number
    total?: number
    pageSizes?: number[]
    /** small ≈ 氚云底栏；default 略高 */
    size?: 'small' | 'default'
    disabled?: boolean
    /** 是否展示「共 N 条」 */
    showTotal?: boolean
    /** 是否展示每页条数 */
    showSizePicker?: boolean
  }>(),
  {
    page: 1,
    pageSize: 10,
    total: 0,
    pageSizes: () => [10, 20, 50],
    size: 'small',
    disabled: false,
    showTotal: true,
    showSizePicker: true,
  },
)

const emit = defineEmits<{
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
  change: [page: number, pageSize: number]
}>()

const pageCount = computed(() =>
  Math.max(1, Math.ceil(Math.max(0, props.total) / Math.max(1, props.pageSize))),
)

const current = computed(() =>
  Math.min(Math.max(1, props.page), pageCount.value),
)

/** 页码窗口：当前附近，最多 5 个数字 + 两端省略 */
const pagerItems = computed(() => {
  const total = pageCount.value
  const cur = current.value
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1) as Array<number | 'ellipsis'>
  }
  const items: Array<number | 'ellipsis'> = [1]
  let start = Math.max(2, cur - 1)
  let end = Math.min(total - 1, cur + 1)
  if (cur <= 3) {
    start = 2
    end = 4
  } else if (cur >= total - 2) {
    start = total - 3
    end = total - 1
  }
  if (start > 2) items.push('ellipsis')
  for (let i = start; i <= end; i++) items.push(i)
  if (end < total - 1) items.push('ellipsis')
  items.push(total)
  return items
})

const sizeOptions = computed(() =>
  props.pageSizes.map((n) => ({ value: n, label: `${n} 条/页` })),
)

function go(p: number) {
  if (props.disabled) return
  const next = Math.min(Math.max(1, p), pageCount.value)
  if (next === props.page) return
  emit('update:page', next)
  emit('change', next, props.pageSize)
}

function onSizeChange(e: Event) {
  if (props.disabled) return
  const next = Number((e.target as HTMLSelectElement).value)
  if (!Number.isFinite(next) || next <= 0) return
  emit('update:pageSize', next)
  const newCount = Math.max(1, Math.ceil(Math.max(0, props.total) / next))
  const nextPage = Math.min(props.page, newCount)
  if (nextPage !== props.page) emit('update:page', nextPage)
  emit('change', nextPage, next)
}
</script>

<template>
  <nav
    class="sd-pagination"
    :class="[`sd-pagination--${size}`, { 'is-disabled': disabled }]"
    aria-label="分页"
  >
    <span v-if="showTotal" class="sd-pagination__total">共 {{ total }} 条</span>

    <button
      type="button"
      class="sd-pagination__btn"
      aria-label="上一页"
      :disabled="disabled || current <= 1"
      @click="go(current - 1)"
    >
      <SdIcon name="chevronLeft" :size="14" />
    </button>

    <template v-for="(item, i) in pagerItems" :key="`${item}-${i}`">
      <span v-if="item === 'ellipsis'" class="sd-pagination__ellipsis" aria-hidden="true">
        …
      </span>
      <button
        v-else
        type="button"
        class="sd-pagination__page"
        :class="{ 'is-active': item === current }"
        :aria-current="item === current ? 'page' : undefined"
        :disabled="disabled"
        @click="go(item)"
      >
        {{ item }}
      </button>
    </template>

    <button
      type="button"
      class="sd-pagination__btn"
      aria-label="下一页"
      :disabled="disabled || current >= pageCount"
      @click="go(current + 1)"
    >
      <SdIcon name="chevronRight" :size="14" />
    </button>

    <select
      v-if="showSizePicker"
      class="sd-pagination__sizes"
      :value="pageSize"
      :disabled="disabled"
      aria-label="每页条数"
      @change="onSizeChange"
    >
      <option v-for="opt in sizeOptions" :key="opt.value" :value="opt.value">
        {{ opt.label }}
      </option>
    </select>
  </nav>
</template>

<style scoped>
.sd-pagination {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--sd-color-muted, #8c8c8c);
  font-size: 12px;
  line-height: 1;
  user-select: none;
}
.sd-pagination.is-disabled {
  opacity: 0.55;
  pointer-events: none;
}
.sd-pagination__total {
  margin-right: 2px;
  white-space: nowrap;
  color: var(--sd-color-secondary, #595959);
}
.sd-pagination__btn,
.sd-pagination__page {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: var(--sd-radius-xs, 6px);
  background: transparent;
  color: var(--sd-color-fg, #262626);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  transition:
    color 0.15s,
    border-color 0.15s,
    background 0.15s;
}
.sd-pagination--small .sd-pagination__btn,
.sd-pagination--small .sd-pagination__page {
  min-width: 26px;
  height: 26px;
  font-size: 12px;
}
.sd-pagination__btn:hover:not(:disabled),
.sd-pagination__page:hover:not(:disabled):not(.is-active) {
  color: var(--sd-comp-Pagination-color-primary, var(--sd-color-primary, #107fff));
  background: var(
    --sd-comp-Pagination-color-primary-soft,
    var(--sd-color-primary-soft, #f3f7ff)
  );
}
.sd-pagination__btn:disabled {
  color: var(--sd-color-disabled, #bfbfbf);
  cursor: not-allowed;
}
.sd-pagination__page.is-active {
  border-color: var(--sd-comp-Pagination-color-primary, var(--sd-color-primary, #107fff));
  color: var(--sd-comp-Pagination-color-primary, var(--sd-color-primary, #107fff));
  background: var(--sd-color-bg, #fff);
  font-weight: 500;
}
.sd-pagination__ellipsis {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 26px;
  color: var(--sd-color-muted, #8c8c8c);
  letter-spacing: 1px;
}
.sd-pagination__sizes {
  box-sizing: border-box;
  height: 28px;
  margin-left: 2px;
  padding: 0 24px 0 10px;
  border: 1px solid var(--sd-color-border, #d9d9d9);
  border-radius: var(--sd-radius-xs, 6px);
  background-color: var(--sd-color-bg, #fff);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238c8c8c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 8px center;
  background-size: 12px;
  color: var(--sd-color-fg, #262626);
  font-size: 12px;
  line-height: 26px;
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.sd-pagination--small .sd-pagination__sizes {
  height: 26px;
  line-height: 24px;
}
.sd-pagination__sizes:hover:not(:disabled) {
  border-color: var(--sd-comp-Pagination-color-primary, var(--sd-color-primary, #107fff));
}
.sd-pagination__sizes:focus {
  outline: none;
  border-color: var(--sd-comp-Pagination-color-primary, var(--sd-color-primary, #107fff));
  box-shadow: 0 0 0 var(--sd-control-ring-width, 3px)
    var(--sd-comp-Pagination-color-ring, var(--sd-color-ring, rgba(16, 127, 255, 0.2)));
}
.sd-pagination__sizes:disabled {
  color: var(--sd-color-disabled, #bfbfbf);
  cursor: not-allowed;
}
</style>
