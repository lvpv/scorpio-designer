<script setup lang="ts">
/**
 * 子表行抽屉：竖排完整表单 + 上一条/下一条（验证仓对齐，Teleport 无 Naive）
 */
import { computed, watch } from 'vue'
import type { FormFieldNode } from '@scorpio/designer-core'
import { SdIcon } from '@scorpio/designer-ui'
import SubTableCell from './SubTableCell.vue'

export type SubTableRow = {
  id: string
  values: Record<string, unknown>
}

const props = withDefaults(
  defineProps<{
    show: boolean
    title?: string
    columns?: FormFieldNode[]
    row?: SubTableRow | null
    canPrev?: boolean
    canNext?: boolean
  }>(),
  {
    title: '子表',
    columns: () => [],
    row: null,
    canPrev: false,
    canNext: false,
  },
)

const emit = defineEmits<{
  'update:show': [value: boolean]
  prev: []
  next: []
}>()

const open = computed({
  get: () => props.show,
  set: (v: boolean) => emit('update:show', v),
})

watch(
  () => props.show,
  (v) => {
    if (typeof document === 'undefined') return
    document.body.style.overflow = v ? 'hidden' : ''
  },
)

function setValue(colCode: string, value: unknown) {
  if (!props.row) return
  props.row.values = { ...(props.row.values || {}), [colCode]: value }
}

function close() {
  open.value = false
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="st-drawer"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @keydown.esc.prevent="close"
    >
      <div class="st-drawer__mask" @click="close" />
      <aside class="st-drawer__panel">
        <header class="st-drawer__header">
          <strong>{{ title }}</strong>
          <button type="button" class="st-drawer__close" aria-label="关闭" @click="close">
            <SdIcon name="close" :size="16" />
          </button>
        </header>
        <div v-if="row" class="st-drawer__body">
          <div v-for="col in columns" :key="col.code" class="st-drawer__field">
            <div class="st-drawer__label">{{ col.label || '未命名' }}</div>
            <SubTableCell
              :node="col"
              :model-value="row.values?.[col.code]"
              :compact="false"
              @update:model-value="setValue(col.code, $event)"
            />
          </div>
        </div>
        <footer class="st-drawer__footer">
          <button type="button" class="st-btn" :disabled="!canPrev" @click="emit('prev')">
            上一条
          </button>
          <button type="button" class="st-btn" :disabled="!canNext" @click="emit('next')">
            下一条
          </button>
        </footer>
      </aside>
    </div>
  </Teleport>
</template>

<style scoped>
.st-drawer {
  position: fixed;
  inset: 0;
  z-index: 1300;
}
.st-drawer__mask {
  position: absolute;
  inset: 0;
  background: var(--sd-color-mask, rgba(0, 0, 0, 0.45));
}
.st-drawer__panel {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  flex-direction: column;
  width: min(420px, 100%);
  height: 100%;
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  color: var(--sd-color-fg, #1f1f1f);
  box-shadow: var(--sd-shadow-pop, -8px 0 24px rgba(0, 0, 0, 0.18));
}
.st-drawer__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
}
.st-drawer__header strong {
  font: 600 14px var(--sd-font-family);
}
.st-drawer__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--sd-color-icon, #1f1f1f);
  cursor: pointer;
}
.st-drawer__close:hover {
  background: var(--sd-color-hover, #f2f3f5);
}
.st-drawer__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
}
.st-drawer__field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.st-drawer__label {
  color: var(--sd-color-label, #1f1f1f);
  font-size: 13px;
  font-weight: 500;
  line-height: 22px;
}
.st-drawer__footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--sd-color-divider, #eff0f1);
}
.st-btn {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--sd-color-border, #d9d9d9);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  cursor: pointer;
}
.st-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.st-btn:hover:not(:disabled) {
  border-color: var(--sd-color-primary, #107fff);
  color: var(--sd-color-primary, #107fff);
}
</style>
