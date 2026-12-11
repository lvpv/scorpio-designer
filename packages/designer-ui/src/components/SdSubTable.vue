<script setup lang="ts">
/**
 * 子表字段壳（渲染器 / 插件 component）
 * - 设计画布由 form-designer SubTableLayout 接管
 * - 运行态按列 type 走 pluginRegistry（对齐设计器 SubTableCell）
 * - 窄屏/手机：卡片纵向，一行一个字段
 */
import { computed, inject, ref } from 'vue'
import type { FormFieldNode } from '@scorpio/designer-core'
import type { SdFieldProps } from '../types'
import { compactLayoutKey } from '../compactLayout'
import {
  pluginRegistryKey,
  resolvePluginRegistry,
} from '../pluginRegistry'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>[]]
}>()

const compactLayout = inject(compactLayoutKey, ref(false))
const registryRaw = inject(pluginRegistryKey, null)
const registry = computed(() => resolvePluginRegistry(registryRaw))

const label = computed(() => props.node.label || '子表')
const columns = computed(() => props.node.children || [])

const rows = computed({
  get(): Record<string, unknown>[] {
    return Array.isArray(props.modelValue)
      ? (props.modelValue as Record<string, unknown>[])
      : []
  },
  set(v: Record<string, unknown>[]) {
    emit('update:modelValue', v)
  },
})

function emptyRow(): Record<string, unknown> {
  const row: Record<string, unknown> = {}
  for (const col of columns.value) row[col.code] = null
  return row
}

function addRow() {
  rows.value = [...rows.value, emptyRow()]
}

function removeRow(index: number) {
  rows.value = rows.value.filter((_, i) => i !== index)
}

function setCell(rowIndex: number, col: FormFieldNode, value: unknown) {
  const next = rows.value.map((r, i) =>
    i === rowIndex ? { ...r, [col.code]: value } : r,
  )
  rows.value = next
}

function cellComponent(col: FormFieldNode) {
  const type = col?.type
  if (!type || !registry.value) return null
  return registry.value.get(type)?.component ?? null
}

function cellNode(col: FormFieldNode): FormFieldNode {
  // 子表格子隐藏自带 label（列头已有）
  return {
    ...col,
    props: {
      ...(col.props || {}),
      // 保持原 props；样式层隐藏 label
    },
  }
}
</script>

<template>
  <div class="sd-subtable" :class="{ 'is-compact': compactLayout }">
    <div class="sd-subtable__head">
      <div class="sd-subtable__label">{{ label }}</div>
      <button
        v-if="!preview && !disabled"
        type="button"
        class="sd-subtable__add"
        @click="addRow"
      >
        + 新增
      </button>
    </div>
    <div v-if="!columns.length" class="sd-subtable__empty">暂无列</div>
    <template v-else-if="compactLayout">
      <div v-if="!rows.length" class="sd-subtable__empty">暂无数据</div>
      <div
        v-for="(row, ri) in rows"
        :key="ri"
        class="sd-subtable__card"
      >
        <div class="sd-subtable__card-head">
          <span class="sd-subtable__card-seq">#{{ ri + 1 }}</span>
          <button
            v-if="!preview && !disabled"
            type="button"
            class="sd-subtable__link"
            @click="removeRow(ri)"
          >
            删除
          </button>
        </div>
        <div
          v-for="col in columns"
          :key="col.code"
          class="sd-subtable__field"
        >
          <div class="sd-subtable__field-label">{{ col.label || col.code }}</div>
          <div class="sd-subtable__cell">
            <component
              :is="cellComponent(col)"
              v-if="cellComponent(col)"
              :node="cellNode(col)"
              :model-value="row[col.code]"
              :preview="preview"
              :disabled="disabled || Boolean(col.props?.disabled)"
              @update:model-value="setCell(ri, col, $event)"
            />
            <input
              v-else
              class="sd-subtable__input sd-subtable__input--boxed"
              type="text"
              :value="row[col.code] == null ? '' : String(row[col.code])"
              :readonly="preview || disabled || Boolean(col.props?.readonly)"
              :disabled="disabled || Boolean(col.props?.disabled)"
              :placeholder="String(col.props?.placeholder || '请输入')"
              @input="
                setCell(ri, col, ($event.target as HTMLInputElement).value)
              "
            />
          </div>
        </div>
      </div>
    </template>
    <template v-else>
      <table class="sd-subtable__table">
        <thead>
          <tr>
            <th v-for="col in columns" :key="col.code">{{ col.label || col.code }}</th>
            <th v-if="!preview && !disabled" class="sd-subtable__ops">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!rows.length">
            <td :colspan="columns.length + (preview || disabled ? 0 : 1)" class="sd-subtable__empty">
              暂无数据
            </td>
          </tr>
          <tr v-for="(row, ri) in rows" :key="ri">
            <td v-for="col in columns" :key="col.code">
              <div class="sd-subtable__cell">
                <component
                  :is="cellComponent(col)"
                  v-if="cellComponent(col)"
                  :node="cellNode(col)"
                  :model-value="row[col.code]"
                  :preview="preview"
                  :disabled="disabled || Boolean(col.props?.disabled)"
                  @update:model-value="setCell(ri, col, $event)"
                />
                <input
                  v-else
                  class="sd-subtable__input"
                  type="text"
                  :value="row[col.code] == null ? '' : String(row[col.code])"
                  :readonly="preview || disabled || Boolean(col.props?.readonly)"
                  :disabled="disabled || Boolean(col.props?.disabled)"
                  :placeholder="String(col.props?.placeholder || '请输入')"
                  @input="
                    setCell(
                      ri,
                      col,
                      ($event.target as HTMLInputElement).value,
                    )
                  "
                />
              </div>
            </td>
            <td v-if="!preview && !disabled" class="sd-subtable__ops">
              <button type="button" class="sd-subtable__link" @click="removeRow(ri)">
                删除
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="sd-subtable__hint">
        共 {{ columns.length }} 列 · {{ rows.length }} 行
      </p>
    </template>
  </div>
</template>

<style scoped>
.sd-subtable__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}
.sd-subtable__label {
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  font-weight: 560;
  line-height: 22px;
}
.sd-subtable__add,
.sd-subtable__link {
  border: none;
  background: transparent;
  color: var(--sd-color-primary, #107fff);
  font-size: 13px;
  cursor: pointer;
  padding: 0;
}
.sd-subtable__add:hover,
.sd-subtable__link:hover {
  text-decoration: underline;
}
.sd-subtable__empty,
.sd-subtable__hint {
  color: var(--sd-color-muted, #8f959e);
  font-size: 13px;
}
.sd-subtable__hint {
  margin: 6px 0 0;
}
.sd-subtable__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}
.sd-subtable__table th,
.sd-subtable__table td {
  border: 1px solid var(--sd-color-border, #dee0e3);
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
}
.sd-subtable__table th {
  background: var(--sd-color-surface, #f7f8fa);
  font-weight: 560;
  color: var(--sd-color-fg, #1f1f1f);
}
.sd-subtable__ops {
  width: 64px;
  white-space: nowrap;
}
.sd-subtable__cell {
  min-width: 120px;
}
.sd-subtable__cell :deep(.sd-field) {
  margin: 0;
  gap: 0;
}
.sd-subtable__cell :deep(.sd-field__label),
.sd-subtable__cell :deep(.sd-field-label) {
  display: none;
}
.sd-subtable__input {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--sd-color-fg, #1f1f1f);
  font: inherit;
  outline: none;
}
.sd-subtable__card {
  box-sizing: border-box;
  margin-bottom: 10px;
  padding: 10px 12px;
  border: 1px solid var(--sd-color-border, #dee0e3);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
}
.sd-subtable__card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}
.sd-subtable__card-seq {
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
}
.sd-subtable__field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}
.sd-subtable__field-label {
  font-size: 13px;
  font-weight: 560;
  line-height: 22px;
  color: var(--sd-color-fg, #1f1f1f);
}
.sd-subtable__input--boxed {
  box-sizing: border-box;
  height: var(--sd-control-height, 32px);
  padding: 0 10px;
  border: 1px solid var(--sd-color-border, #dee0e3);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
}
</style>
