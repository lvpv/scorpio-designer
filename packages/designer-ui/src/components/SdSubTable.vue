<script setup lang="ts">
/**
 * 子表字段壳（渲染器 / 插件 component）
 * - 设计画布由 form-designer SubTableLayout 接管
 * - 此处提供受控最小填写态：行对象数组 modelValue；完整工具栏见设计器预览 Runtime
 * - 窄屏/手机：卡片纵向，一行一个字段
 */
import { computed, inject, ref } from 'vue'
import type { FormFieldNode } from '@scorpio/designer-core'
import type { SdFieldProps } from '../types'
import { compactLayoutKey } from '../compactLayout'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>[]]
}>()

const compactLayout = inject(compactLayoutKey, ref(false))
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

function setCell(rowIndex: number, col: FormFieldNode, value: string) {
  const next = rows.value.map((r, i) =>
    i === rowIndex ? { ...r, [col.code]: value } : r,
  )
  rows.value = next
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
          <input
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
              <input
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
        共 {{ columns.length }} 列 · {{ rows.length }} 行（完整工具栏 / CSV / 抽屉见设计器预览）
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
