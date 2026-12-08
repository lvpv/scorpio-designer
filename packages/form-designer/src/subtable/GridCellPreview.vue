<script setup lang="ts">
/**
 * 子表单元格设计态预览 — 对齐氚云 FormGridView / 验证仓 GridCellPreview
 * 禁止塞完整交互控件；统一 ~32px button-display / inGrid 壳
 */
import { computed } from 'vue'
import type { FormFieldNode } from '@scorpio/designer-core'
import { SdIcon } from '@scorpio/designer-ui'
import './subTableControl.css'

const props = defineProps<{
  node: FormFieldNode
}>()

const key = computed(() => props.node?.type || '')

const SELECT_KEYS = new Set([
  'select',
  'radio',
  'checkbox',
  'userSelect',
  'userMulti',
  'deptSelect',
  'deptMulti',
])

const DATE_KEYS = new Set(['date', 'dateRange', 'datetime'])

const INPUT_KEYS = new Set([
  'input',
  'textarea',
  'color',
  'rate',
  'iconSelect',
  'money',
  'formula',
  'summary',
])

const UPLOAD_KEYS = new Set(['fileUpload', 'imageUpload'])

const mode = computed(() => {
  const k = key.value
  if (k === 'switch') return 'switch'
  if (k === 'location' || k === 'address') return 'location'
  if (k === 'number') return 'number'
  if (UPLOAD_KEYS.has(k)) return 'upload'
  if (DATE_KEYS.has(k)) return 'date'
  if (SELECT_KEYS.has(k)) return 'select'
  if (INPUT_KEYS.has(k)) return 'input'
  return 'input'
})

const placeholder = computed(() => {
  const custom = props.node?.props?.placeholder
  if (typeof custom === 'string' && custom) return custom
  const k = key.value
  if (mode.value === 'date') {
    if (k === 'dateRange') return '年-月-日'
    const picker = String(props.node?.props?.picker || '')
    if (picker === 'datetime' || picker === 'datetimerange') return '年-月-日 时:分'
    if (picker === 'month' || picker === 'monthrange') return '年-月'
    if (picker === 'year' || picker === 'yearrange') return '年'
    return '年-月-日'
  }
  if (mode.value === 'select' || mode.value === 'location') return '请选择'
  return '请输入'
})

const suffixIcon = computed(() => {
  if (mode.value === 'date') return 'date'
  if (mode.value === 'select') return 'chevronDown'
  if (mode.value === 'location') return 'location'
  return ''
})
</script>

<template>
  <div class="grid-cell st-ctrl-scope" :data-mode="mode" :data-key="key">
    <div v-if="mode === 'upload'" class="grid-cell__upload">
      <span class="grid-cell__upload-plus">
        <SdIcon name="plus" :size="14" />
      </span>
    </div>

    <div v-else-if="mode === 'switch'" class="grid-cell__switch">
      <span class="grid-cell__switch-track" aria-hidden="true">
        <span class="grid-cell__switch-thumb" />
      </span>
      <span class="grid-cell__switch-label">
        {{ String(node.props?.checkedText || '是') }} /
        {{ String(node.props?.uncheckedText || '否') }}
      </span>
    </div>

    <div v-else-if="mode === 'number'" class="grid-cell__shell">
      <div class="grid-cell__placeholder">{{ placeholder }}</div>
      <span class="grid-cell__suffix grid-cell__number-handlers" aria-hidden="true">
        <i class="grid-cell__num-up" />
        <i class="grid-cell__num-down" />
      </span>
    </div>

    <div v-else class="grid-cell__shell">
      <div class="grid-cell__placeholder">{{ placeholder }}</div>
      <span v-if="suffixIcon" class="grid-cell__suffix">
        <SdIcon :name="suffixIcon" :size="14" />
      </span>
      <span v-else class="grid-cell__suffix" />
    </div>
  </div>
</template>

<style scoped>
.grid-cell {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
  pointer-events: none;
  user-select: none;
}
.grid-cell__shell {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  width: 100%;
  height: var(--st-ctrl-h);
  padding: var(--st-ctrl-pad-y) var(--st-ctrl-pad-x);
  border: 1px solid var(--st-ctrl-border);
  border-radius: var(--st-ctrl-radius);
  background: var(--st-ctrl-bg);
  color: var(--st-ctrl-text);
  font-size: var(--st-ctrl-font);
  line-height: var(--st-ctrl-line);
  overflow: hidden;
}
.grid-cell__placeholder {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--st-ctrl-placeholder);
}
.grid-cell__suffix {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-left: var(--st-ctrl-suffix-gap);
  color: var(--st-ctrl-icon);
}
.grid-cell__number-handlers {
  flex-direction: column;
  gap: 2px;
  width: 16px;
  height: 22px;
}
.grid-cell__num-up,
.grid-cell__num-down {
  display: block;
  width: 0;
  height: 0;
  border-left: 3.5px solid transparent;
  border-right: 3.5px solid transparent;
  opacity: 0.45;
}
.grid-cell__num-up {
  border-bottom: 4px solid currentColor;
}
.grid-cell__num-down {
  border-top: 4px solid currentColor;
}
.grid-cell__upload {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  height: 32px;
}
.grid-cell__upload-plus {
  position: absolute;
  left: 0;
  top: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px dashed var(--st-ctrl-border);
  border-radius: 4px;
  color: var(--st-ctrl-icon);
  background: var(--st-ctrl-bg);
}
.grid-cell__switch {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  height: 32px;
  min-width: 0;
}
.grid-cell__switch-track {
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  border-radius: 10px;
  background: var(--sd-color-border, #d9d9d9);
}
.grid-cell__switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}
.grid-cell__switch-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--sd-color-muted, #8c8c8c);
  font-size: 12px;
}
</style>
