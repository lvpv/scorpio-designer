<script setup>
/**
 * 子表单元格设计态预览 — 对齐氚云 FormGridView 内控件渲染。
 *
 * 氚云并不把完整控件塞进格子，而是统一成 ~32px 的 button-display / inGrid 壳：
 * - 文本/多行/数字 →「请输入」(+ 数字步进器)
 * - 选择/人员/部门/单选/复选 →「请选择」+ 下箭头
 * - 日期 →「年-月-日」+ 日历
 * - 附件/图片 → inGrid 空列表 + plus
 * - 位置 →「请选择」+ 定位标
 * - 签名 → 虚线框「点击添加手写签名」
 */
import { computed, inject } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'
import './subTableControl.css'

const props = defineProps({
  field: { type: Object, required: true },
})

const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)

const key = computed(() => props.field?.componentKey || '')

const SELECT_KEYS = new Set([
  'select', 'dictSelect', 'customSelect', 'cascader', 'treeSelect', 'transfer',
  'radio', 'radioButton', 'checkbox',
  'userSelect', 'userMulti', 'orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti',
  'createdBy', 'owner', 'ownerDept',
  'objectReference', 'recordSelector', 'refForm', 'refMulti',
])

const DATE_KEYS = new Set([
  'date', 'datetime', 'daterange', 'datetimerange', 'month', 'year',
  'createdTime', 'modifiedTime',
])

const INPUT_KEYS = new Set([
  'input', 'textarea', 'barcodeScanner', 'money', 'color', 'slider', 'rate',
  'formula', 'summary', 'refProp', 'extension',
])

const UPLOAD_KEYS = new Set(['fileUpload', 'imageUpload', 'aiOcr'])

const mode = computed(() => {
  const k = key.value
  if (k === 'switch')
    return 'switch'
  if (k === 'signature')
    return 'sign'
  if (k === 'location' || k === 'address' || k === 'regionTreeSelect')
    return 'location'
  if (k === 'number')
    return 'number'
  if (UPLOAD_KEYS.has(k))
    return 'upload'
  if (DATE_KEYS.has(k))
    return 'date'
  if (SELECT_KEYS.has(k))
    return 'select'
  if (k === 'seqNo')
    return 'readonly'
  if (k === 'button')
    return 'button'
  if (INPUT_KEYS.has(k))
    return 'input'
  return 'input'
})

const placeholder = computed(() => {
  const custom = props.field?.props?.placeholder
  if (custom)
    return custom
  const k = key.value
  if (mode.value === 'date') {
    if (k === 'datetime' || k === 'datetimerange' || k === 'createdTime' || k === 'modifiedTime')
      return '年-月-日 时:分'
    if (k === 'month')
      return '年-月'
    if (k === 'year')
      return '年'
    if (k === 'daterange')
      return '年-月-日'
    return '年-月-日'
  }
  if (mode.value === 'select' || mode.value === 'location')
    return '请选择'
  if (k === 'seqNo')
    return '自动生成'
  if (k === 'formula')
    return '公式计算结果'
  if (k === 'summary')
    return '汇总计算结果'
  return '请输入'
})

const suffixIcon = computed(() => {
  if (mode.value === 'date')
    return 'date'
  if (mode.value === 'select')
    return 'chevronDown'
  if (mode.value === 'location')
    return 'region'
  return ''
})
</script>

<template>
  <div class="grid-cell st-ctrl-scope" :data-mode="mode" :data-key="key">
    <!-- 附件 / 图片：氚云 form-attachment|form-photo.inGrid → 仅 32×32 虚线 plus -->
    <div v-if="mode === 'upload'" class="grid-cell__upload">
      <span class="grid-cell__upload-plus">
        <component :is="Icon" v-if="Icon" name="plus" :size="14" />
      </span>
    </div>

    <!-- 签名：氚云 form-hand-sign -->
    <div v-else-if="mode === 'sign'" class="grid-cell__sign">
      <component :is="Icon" v-if="Icon" name="signature" :size="14" />
      <span>点击添加手写签名</span>
    </div>

    <!-- 是/否：保留迷你开关 -->
    <div v-else-if="mode === 'switch'" class="grid-cell__switch">
      <span class="grid-cell__switch-track" aria-hidden="true">
        <span class="grid-cell__switch-thumb" />
      </span>
      <span class="grid-cell__switch-label">
        {{ field.props?.checkedText || '是' }} / {{ field.props?.uncheckedText || '否' }}
      </span>
    </div>

    <!-- 按钮：扁平小按钮 -->
    <div v-else-if="mode === 'button'" class="grid-cell__button">
      {{ field.props?.text || field.label || '按钮' }}
    </div>

    <!-- 数字：button-display + 步进器 -->
    <div v-else-if="mode === 'number'" class="grid-cell__shell">
      <div class="grid-cell__placeholder">{{ placeholder }}</div>
      <span class="grid-cell__suffix grid-cell__number-handlers" aria-hidden="true">
        <i class="grid-cell__num-up" />
        <i class="grid-cell__num-down" />
      </span>
    </div>

    <!-- 默认 / 选择 / 日期 / 位置 / 只读：统一 button-display -->
    <div v-else class="grid-cell__shell">
      <div class="grid-cell__placeholder">{{ placeholder }}</div>
      <span v-if="suffixIcon" class="grid-cell__suffix">
        <component :is="Icon" v-if="Icon" :name="suffixIcon" :size="14" />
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

/* 氚云 .button-display — 令牌见 subTableControl.css */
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

/* 氚云 .form-photo__in-grid：空 list + 绝对定位 32×32 虚线 plus */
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

/* 氚云 .form-hand-sign */
.grid-cell__sign {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 32px;
  border: 1px dashed var(--st-ctrl-border);
  border-radius: 4px;
  background: var(--st-ctrl-bg);
  color: var(--st-ctrl-placeholder);
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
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
  background: #d9d9d9;
}

.grid-cell__switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
}

.grid-cell__switch-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #8c8c8c;
  font-size: 12px;
}

.grid-cell__button {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 12px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  background: #fff;
  color: #1f1f1f;
  font-size: 13px;
  white-space: nowrap;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
