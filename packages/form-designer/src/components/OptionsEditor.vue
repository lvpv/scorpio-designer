<script setup lang="ts">
/**
 * 选项编辑器 · 对标氚云
 * - 标签值相同开关（默认开）
 * - 彩色开关 + 标签后色板（预设 / 自定义）
 * - 行首单选/复选 = 默认值
 * - 拖拽排序 / 红垃圾桶删除
 * - 底部：添加选项 | 批量编辑
 */
import { computed, nextTick, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import {
  SdColorPicker,
  SdIcon,
  SdSwitchPrimitive,
  SdTextControl,
  presetColorAt,
} from '@scorpio/designer-ui'
import {
  OPTION_LABEL_VALUE_SEP,
  dedupeOptionRows,
  parseOptionBatch,
  serializeOptionBatch,
  validateOptionBatch,
} from '../optionBatchText'

export type OptionRow = {
  label: string
  value: string
  color?: string
  /** 拖拽稳定键（不落盘） */
  uid?: string
}

const props = defineProps<{
  modelValue: OptionRow[]
  colorful?: boolean
  /** 标签与值相同（默认 true） */
  labelEqualsValue?: boolean
  /** 多选默认值（复选 / 下拉多选） */
  multiple?: boolean
  /** 当前默认值：单选为 string，多选为 string[] */
  defaultValue?: unknown
}>()

const emit = defineEmits<{
  'update:modelValue': [value: OptionRow[]]
  'update:colorful': [value: boolean]
  'update:labelEqualsValue': [value: boolean]
  'update:defaultValue': [value: string | string[] | undefined]
  /** 多键一次写入，避免同 tick 多次 setProp 冲掉 / 双历史 */
  'patch-props': [partial: Record<string, unknown>]
}>()

const same = computed(() => props.labelEqualsValue !== false)
const multi = computed(() => Boolean(props.multiple))

const defaultSet = computed(() => {
  const raw = props.defaultValue
  if (multi.value) {
    const arr = Array.isArray(raw) ? raw : raw == null || raw === '' ? [] : [raw]
    return new Set(arr.map((v) => String(v)))
  }
  if (raw == null || raw === '') return new Set<string>()
  return new Set([String(raw)])
})

function rowValue(row: OptionRow) {
  return String(row.value ?? '').trim() || String(row.label ?? '').trim()
}

function isDefault(row: OptionRow) {
  const v = rowValue(row)
  return v !== '' && defaultSet.value.has(v)
}

function toggleDefault(row: OptionRow) {
  const v = rowValue(row)
  if (!v) return
  if (multi.value) {
    const next = new Set(defaultSet.value)
    if (next.has(v)) next.delete(v)
    else next.add(v)
    emit('patch-props', { defaultValue: [...next] })
    return
  }
  /* 单选：再点一次可取消默认 */
  if (defaultSet.value.has(v) && defaultSet.value.size === 1) {
    emit('patch-props', { defaultValue: undefined })
    return
  }
  emit('patch-props', { defaultValue: v })
}

let uidSeq = 0
function nextUid() {
  uidSeq += 1
  return `opt_${Date.now().toString(36)}_${uidSeq}`
}

/** 按位对齐补 uid，避免每次 get 换新键导致拖拽闪断 */
const uidSlot = ref<string[]>([])

function ensureUidSlots(len: number) {
  const next = uidSlot.value.slice(0, len)
  while (next.length < len) next.push(nextUid())
  uidSlot.value = next
}

watch(
  () => props.modelValue.length,
  (len) => ensureUidSlots(len),
  { immediate: true },
)

const rows = computed({
  get: () =>
    props.modelValue.map((row, i) => ({
      ...row,
      uid: row.uid || uidSlot.value[i] || nextUid(),
    })),
  set: (v: OptionRow[]) => {
    uidSlot.value = v.map((r) => r.uid || nextUid())
    emit(
      'update:modelValue',
      v.map(({ label, value, color }) => ({
        label,
        value,
        ...(color ? { color } : {}),
      })),
    )
  },
})

const batchOpen = ref(false)
const batchDraft = ref('')
const batchError = ref('')
const batchTextareaRef = ref<HTMLTextAreaElement | null>(null)
const tip = ref('')
let tipTimer: ReturnType<typeof setTimeout> | null = null

function showTip(msg: string) {
  tip.value = msg
  if (tipTimer) clearTimeout(tipTimer)
  tipTimer = setTimeout(() => {
    tip.value = ''
    tipTimer = null
  }, 2600)
}

function commitRows(list: OptionRow[], notifyDedupe = true) {
  const normalized = list.map((row) => ({
    label: row.label,
    value: same.value ? row.label : row.value === '' ? row.label : row.value,
    ...(row.color ? { color: row.color } : {}),
  }))
  const { rows: unique, removed } = dedupeOptionRows(normalized)
  ensureUidSlots(unique.length)
  emit('update:modelValue', unique)
  if (notifyDedupe && removed > 0) {
    showTip('存在重复项，已自动去重')
  }
  return removed
}

function patch(index: number, key: 'label' | 'value' | 'color', text: string) {
  const prev = props.modelValue[index]
  const next = props.modelValue.map((row, i) => {
    if (i !== index) return row
    if (key === 'color') {
      return {
        label: row.label,
        value: row.value,
        ...(text ? { color: text } : {}),
      }
    }
    if (key === 'label' && same.value) {
      return { ...row, label: text, value: text }
    }
    return { ...row, [key]: text }
  })
  emit('update:modelValue', next)

  /* 改 value/标签值相同时同步默认值引用 */
  if (!prev || (key !== 'label' && key !== 'value')) return
  const oldV = rowValue(prev)
  const updated = next[index]
  if (!updated || !oldV || !defaultSet.value.has(oldV)) return
  const newV = rowValue(updated)
  if (oldV === newV) return
  if (multi.value) {
    emit('patch-props', {
      defaultValue: [...defaultSet.value]
        .map((x) => (x === oldV ? newV : x))
        .filter(Boolean),
    })
  } else {
    emit('patch-props', { defaultValue: newV || undefined })
  }
}

function onRowBlur() {
  commitRows(props.modelValue)
}

function usedValues() {
  return new Set(
    props.modelValue.map(
      (r) => String(r.value ?? '').trim() || String(r.label ?? '').trim(),
    ),
  )
}

function addRow() {
  const used = usedValues()
  let n = props.modelValue.length + 1
  let text = `选项${n}`
  while (used.has(text) || used.has(String(n))) {
    n += 1
    text = `选项${n}`
  }
  uidSlot.value = [...uidSlot.value, nextUid()]
  emit('update:modelValue', [
    ...props.modelValue,
    {
      label: text,
      value: same.value ? text : String(n),
      color: props.colorful
        ? presetColorAt(props.modelValue.length)
        : undefined,
    },
  ])
}

function removeRow(index: number) {
  const removed = props.modelValue[index]
  uidSlot.value = uidSlot.value.filter((_, i) => i !== index)
  emit(
    'update:modelValue',
    props.modelValue.filter((_, i) => i !== index),
  )
  if (!removed) return
  const v = rowValue(removed)
  if (!v || !defaultSet.value.has(v)) return
  if (multi.value) {
    emit('patch-props', {
      defaultValue: [...defaultSet.value].filter((x) => x !== v),
    })
  } else {
    emit('patch-props', { defaultValue: undefined })
  }
}

function onColorfulChange(v: boolean) {
  if (!v) {
    emit('patch-props', { colorful: false })
    return
  }
  /* 开启彩色：补齐缺失色（与 colorful 同一次写入） */
  const next = props.modelValue.map((row, i) => ({
    label: row.label,
    value: row.value,
    color: row.color || presetColorAt(i),
  }))
  emit('patch-props', { colorful: true, options: next })
}

/** 标签「选项1」→ 值「1」；没有数字则用序号 */
function defaultSplitValue(label: string, index: number) {
  const m = String(label ?? '').match(/(\d+)\s*$/)
  return m?.[1] || String(index + 1)
}

function onSameChange(v: boolean) {
  if (!v) {
    /* 关闭「标签值相同」：原同步值改成 1/2/3…（对标氚云默认） */
    const next = props.modelValue.map((row, i) => {
      const label = String(row.label ?? '')
      const value = String(row.value ?? '')
      const split =
        value === '' || value === label
          ? defaultSplitValue(label, i)
          : value
      return {
        label: row.label,
        value: split,
        ...(row.color ? { color: row.color } : {}),
      }
    })
    const remap = new Map(
      props.modelValue.map((row, i) => [rowValue(row), next[i]!.value]),
    )
    const patch: Record<string, unknown> = {
      optionsLabelEqualsValue: false,
      options: next,
    }
    if (multi.value) {
      const mapped = [...defaultSet.value]
        .map((x) => remap.get(x) ?? x)
        .filter(Boolean)
      patch.defaultValue = mapped
    } else if (defaultSet.value.size) {
      const old = [...defaultSet.value][0]!
      patch.defaultValue = remap.get(old) ?? old
    }
    ensureUidSlots(next.length)
    emit('patch-props', patch)
    return
  }
  const normalized = props.modelValue.map((row) => ({
    label: row.label,
    value: row.label,
    ...(row.color ? { color: row.color } : {}),
  }))
  const { rows: unique, removed } = dedupeOptionRows(normalized)
  ensureUidSlots(unique.length)
  /* 打开同步：默认值跟着改回标签 */
  const remapOn = new Map(
    props.modelValue.map((row, i) => [
      rowValue(row),
      String(unique[i]?.label ?? row.label ?? ''),
    ]),
  )
  const patchOn: Record<string, unknown> = {
    optionsLabelEqualsValue: true,
    options: unique,
  }
  if (multi.value) {
    patchOn.defaultValue = [...defaultSet.value]
      .map((x) => remapOn.get(x) ?? x)
      .filter(Boolean)
  } else if (defaultSet.value.size) {
    const old = [...defaultSet.value][0]!
    patchOn.defaultValue = remapOn.get(old) || undefined
  }
  emit('patch-props', patchOn)
  if (removed > 0) showTip('存在重复项，已自动去重')
}

async function openBatch() {
  batchDraft.value = serializeOptionBatch(props.modelValue, same.value)
  batchError.value = ''
  batchOpen.value = true
  await nextTick()
  batchTextareaRef.value?.focus()
}

function closeBatch() {
  batchOpen.value = false
  batchError.value = ''
}

function onBatchDraftInput() {
  if (batchError.value) batchError.value = ''
}

function confirmBatch() {
  const issues = validateOptionBatch(batchDraft.value, same.value)
  if (issues.length) {
    batchError.value = issues.map((x) => x.message).join('；')
    nextTick(() => batchTextareaRef.value?.focus())
    return
  }
  const next = parseOptionBatch(batchDraft.value, same.value, !!props.colorful)
  /* 尽量保留原有颜色（按索引对齐） */
  const merged = next.map((row, i) => ({
    label: row.label,
    value: row.value,
    ...(props.colorful
      ? {
          color:
            props.modelValue[i]?.color || row.color || presetColorAt(i),
        }
      : {}),
  }))
  commitRows(merged)
  batchError.value = ''
  batchOpen.value = false
}

const batchHint = computed(() =>
  same.value
    ? '每行对应一个选项'
    : `每行对应一个选项；标签与值用「${OPTION_LABEL_VALUE_SEP.trim()}」分隔，例如：显示名${OPTION_LABEL_VALUE_SEP}code（也支持 Tab，或两个及以上空格）`,
)
</script>

<template>
  <div class="sd-options">
    <div class="sd-options__head">
      <span class="sd-options__title">选项</span>
      <div class="sd-options__head-actions">
        <!-- 勿用 label 包裹 Switch：点按钮会再触发一次 label 激活，开关被双击抵消 -->
        <div class="sd-options__switch">
          <span id="sd-opt-same-label">标签值相同</span>
          <SdSwitchPrimitive
            size="sm"
            id="sd-opt-same"
            name="optionsLabelEqualsValue"
            :model-value="same"
            on-text=""
            off-text=""
            @update:model-value="onSameChange"
          />
        </div>
        <div class="sd-options__switch">
          <span id="sd-opt-colorful-label">彩色</span>
          <SdSwitchPrimitive
            size="sm"
            id="sd-opt-colorful"
            name="colorful"
            :model-value="!!colorful"
            on-text=""
            off-text=""
            @update:model-value="onColorfulChange"
          />
        </div>
      </div>
    </div>

    <draggable
      v-model="rows"
      class="sd-options__list"
      item-key="uid"
      handle=".sd-options__drag"
      :animation="200"
      ghost-class="sd-options__ghost"
      :force-fallback="true"
    >
      <template #item="{ element, index }">
        <div
          class="sd-options__row"
          :class="{
            'is-colorful': colorful,
            'is-split': !same,
          }"
        >
          <button
            type="button"
            class="sd-options__default"
            :class="{
              'is-on': isDefault(element),
              'is-check': multi,
            }"
            :role="multi ? 'checkbox' : 'radio'"
            :aria-checked="isDefault(element)"
            :title="multi ? '设为默认（可多选）' : '设为默认'"
            :aria-label="multi ? '设为默认（可多选）' : '设为默认'"
            @pointerdown.stop
            @mousedown.stop
            @click.stop.prevent="toggleDefault(element)"
          />
          <SdTextControl
            size="sm"
            :model-value="element.label"
            :placeholder="same ? '选项' : '标签'"
            @update:model-value="patch(index, 'label', $event)"
            @blur="onRowBlur"
          />
          <SdTextControl
            v-if="!same"
            size="sm"
            :model-value="element.value"
            placeholder="值"
            @update:model-value="patch(index, 'value', $event)"
            @blur="onRowBlur"
          />
          <SdColorPicker
            v-if="colorful"
            :model-value="element.color"
            @update:model-value="
              patch(index, 'color', $event == null ? '' : $event)
            "
          />
          <button
            type="button"
            class="sd-options__icon-btn is-danger"
            title="删除"
            aria-label="删除选项"
            @click="removeRow(index)"
          >
            <SdIcon name="trash" :size="12" />
          </button>
          <button
            type="button"
            class="sd-options__icon-btn sd-options__drag"
            title="拖动排序"
            aria-label="拖动排序"
          >
            <SdIcon name="gripVertical" :size="12" />
          </button>
        </div>
      </template>
    </draggable>

    <div v-if="!modelValue.length" class="sd-options__empty">暂无选项</div>

    <div class="sd-options__footer">
      <button type="button" class="sd-options__link" @click="addRow">
        添加选项
      </button>
      <span class="sd-options__divider" aria-hidden="true" />
      <button type="button" class="sd-options__link" @click="openBatch">
        批量编辑
      </button>
      <span v-if="tip" class="sd-options__tip" role="status">{{ tip }}</span>
    </div>

    <Teleport to="body">
      <div
        v-if="batchOpen"
        class="sd-options-batch"
        @click.self="closeBatch"
      >
        <div
          class="sd-options-batch__card"
          role="dialog"
          aria-modal="true"
          aria-label="批量编辑"
        >
          <header class="sd-options-batch__head">
            <strong>批量编辑</strong>
            <button
              type="button"
              class="sd-options-batch__close"
              aria-label="关闭"
              @click="closeBatch"
            >
              <SdIcon name="close" :size="16" />
            </button>
          </header>
          <p class="sd-options-batch__hint">{{ batchHint }}</p>
          <textarea
            ref="batchTextareaRef"
            v-model="batchDraft"
            class="sd-options-batch__textarea"
            :class="{ 'is-error': Boolean(batchError) }"
            rows="10"
            spellcheck="false"
            @input="onBatchDraftInput"
          />
          <p v-if="batchError" class="sd-options-batch__error" role="alert">
            {{ batchError }}
          </p>
          <footer class="sd-options-batch__foot">
            <button
              type="button"
              class="sd-options-batch__btn"
              @click="closeBatch"
            >
              取消
            </button>
            <button
              type="button"
              class="sd-options-batch__btn is-primary"
              @click="confirmBatch"
            >
              确定
            </button>
          </footer>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.sd-options {
  margin-top: 4px;
  margin-bottom: 4px;
}

.sd-options__head {
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 16px 0 12px;
  padding: 0 0 8px;
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
  min-width: 0;
}

.sd-options__title {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 0;
  white-space: nowrap;
  font-size: 14px;
  font-weight: 700;
  color: var(--sd-color-fg, #1f1f1f);
  letter-spacing: 0;
  line-height: 22px;
}

.sd-options__title::before {
  display: none;
}

.sd-options__head-actions {
  display: inline-flex;
  flex: 1 1 auto;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  min-width: 0;
}

.sd-options__switch {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  margin: 0;
  white-space: nowrap;
  font-size: 12px;
  line-height: 16px;
  color: var(--sd-color-fg, #1f1f1f);
  cursor: pointer;
  user-select: none;
}

.sd-options__switch :deep(.sd-switch-row) {
  min-height: 0;
}

.sd-options__empty {
  margin: 0 0 8px;
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}

.sd-options__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.sd-options__row {
  /* 默认 | 标签 | 删 | 拖 */
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr) 20px 18px;
  gap: 3px;
  align-items: center;
  min-width: 0;
}

.sd-options__row.is-colorful {
  /* 默认 | 标签 | 色 | 删 | 拖 */
  grid-template-columns: 16px minmax(0, 1fr) 18px 20px 18px;
}

.sd-options__row.is-split {
  /* 默认 | 标签 | 值 | 删 | 拖 — 给标签/值更多宽度 */
  grid-template-columns: 16px minmax(0, 1fr) minmax(0, 1fr) 20px 18px;
}

.sd-options__row.is-colorful.is-split {
  /* 默认 | 标签 | 值 | 色 | 删 | 拖 */
  grid-template-columns: 16px minmax(0, 1fr) minmax(0, 1fr) 18px 20px 18px;
}

.sd-options__row :deep(.sd-color-picker__swatch) {
  width: 18px;
  height: 18px;
  border-radius: 3px;
}

.sd-options__default {
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  margin: 0;
  padding: 0;
  border: 1px solid var(--sd-color-border-strong, #c0c4cc);
  border-radius: 50%;
  background: #fff;
  cursor: pointer;
  flex: none;
  appearance: none;
  -webkit-appearance: none;
}

.sd-options__default.is-check {
  border-radius: 3px;
}

.sd-options__default.is-on {
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary, #3370ff);
  box-shadow: inset 0 0 0 2px #fff;
}

.sd-options__default.is-check.is-on {
  box-shadow: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath fill='%23fff' d='M4.7 8.6 2.2 6.1l.9-.9 1.6 1.6 3.7-3.7.9.9z'/%3E%3C/svg%3E");
  background-size: 10px 10px;
  background-position: center;
  background-repeat: no-repeat;
}

.sd-options__icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--sd-color-icon, #1f1f1f);
  cursor: pointer;
}

.sd-options__icon-btn:hover {
  background: var(--sd-color-surface, #f7f8fa);
}

.sd-options__icon-btn.is-danger {
  color: var(--sd-color-danger, #f54a45);
}

.sd-options__icon-btn.is-danger:hover {
  background: color-mix(in srgb, var(--sd-color-danger, #f54a45) 10%, transparent);
}

.sd-options__drag {
  cursor: grab;
  color: var(--sd-color-icon, #1f1f1f);
}

.sd-options__drag:active {
  cursor: grabbing;
}

.sd-options__ghost {
  opacity: 0.5;
}

.sd-options__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.sd-options__tip {
  margin-left: auto;
  font-size: 12px;
  line-height: 18px;
  color: var(--sd-color-warning, #de7802);
}

.sd-options__link {
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--sd-color-primary, #3370ff);
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}

.sd-options__link:hover {
  opacity: 0.85;
}

.sd-options__divider {
  display: inline-block;
  width: 1px;
  height: 12px;
  background: var(--sd-color-border, #dee0e3);
}

.sd-options-batch {
  position: fixed;
  inset: 0;
  z-index: 3200;
  display: grid;
  place-items: center;
  padding: 24px;
  background: rgba(31, 35, 41, 0.45);
  box-sizing: border-box;
}

.sd-options-batch__card {
  width: min(520px, 100%);
  background: var(--sd-color-bg, #fff);
  border-radius: 8px;
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.18);
  overflow: hidden;
}

.sd-options-batch__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 0;
}

.sd-options-batch__head strong {
  font-size: 16px;
  font-weight: 600;
  color: var(--sd-color-fg, #1f2329);
}

.sd-options-batch__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
  cursor: pointer;
}

.sd-options-batch__hint {
  margin: 10px 16px 8px;
  font-size: 13px;
  line-height: 20px;
  color: var(--sd-color-secondary, #646a73);
}

.sd-options-batch__textarea {
  display: block;
  width: calc(100% - 32px);
  margin: 0 16px;
  padding: 10px 12px;
  box-sizing: border-box;
  min-height: 220px;
  resize: vertical;
  border: 1px solid var(--sd-color-primary, #3370ff);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f2329);
  font: inherit;
  font-size: 13px;
  line-height: 22px;
  outline: none;
}

.sd-options-batch__textarea.is-error {
  border-color: var(--sd-color-danger, #f54a45);
}

.sd-options-batch__error {
  margin: 8px 16px 0;
  color: var(--sd-color-danger, #f54a45);
  font-size: 12px;
  line-height: 18px;
}

.sd-options-batch__foot {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 14px 16px 16px;
}

.sd-options-batch__btn {
  min-width: 72px;
  height: 32px;
  padding: 0 14px;
  border: 1px solid var(--sd-color-border, #dee0e3);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f2329);
  font-size: 13px;
  cursor: pointer;
}

.sd-options-batch__btn.is-primary {
  border-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary, #3370ff);
  color: #fff;
}
</style>
