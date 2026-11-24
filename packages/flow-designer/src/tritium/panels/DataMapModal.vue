<script setup lang="ts">
/** 子流程数据流转规则 · 父↔子字段相互填充（docs/12 §6.5.2） */
import { reactive, watch } from 'vue'

export type DataMapRow = {
  parentField: string
  childField: string
  direction: 'parentToChild' | 'childToParent' | 'both'
}

const props = defineProps<{
  open: boolean
  modelValue?: DataMapRow[]
  parentFields?: { fieldCode: string; label?: string }[]
  childFields?: { fieldCode: string; label?: string }[]
}>()
const emit = defineEmits<{
  'update:open': [v: boolean]
  confirm: [rows: DataMapRow[]]
}>()

const rows = reactive<DataMapRow[]>([])

const demoParent = [
  { fieldCode: 'Title', label: '标题' },
  { fieldCode: 'Amount', label: '金额' },
  { fieldCode: 'Originator', label: '发起人' },
]
const demoChild = [
  { fieldCode: 'Title', label: '标题' },
  { fieldCode: 'Amount', label: '金额' },
  { fieldCode: 'OwnerId', label: '拥有者' },
]

watch(
  () => props.open,
  (o) => {
    if (!o) return
    rows.splice(
      0,
      rows.length,
      ...(props.modelValue?.map((r) => ({ ...r })) || []),
    )
    if (!rows.length) {
      rows.push({
        parentField: '',
        childField: '',
        direction: 'parentToChild',
      })
    }
  },
)

function parentOpts() {
  return props.parentFields?.length ? props.parentFields : demoParent
}
function childOpts() {
  return props.childFields?.length ? props.childFields : demoChild
}

function add() {
  rows.push({ parentField: '', childField: '', direction: 'parentToChild' })
}
function remove(i: number) {
  rows.splice(i, 1)
  if (!rows.length) add()
}
function close() {
  emit('update:open', false)
}
function ok() {
  emit(
    'confirm',
    rows
      .filter((r) => r.parentField.trim() && r.childField.trim())
      .map((r) => ({ ...r })),
  )
  close()
}
</script>

<template>
  <div v-if="open" class="sd-modal" @click.self="close">
    <div class="sd-modal__card">
      <header>
        <strong>数据流转规则</strong>
        <button type="button" @click="close">×</button>
      </header>
      <div class="sd-modal__body">
        <p class="tip">
          父流程与子流程间的数据相互填充。可配置发起时父→子，或结束后子→父回写。
        </p>
        <table>
          <thead>
            <tr>
              <th>父流程字段</th>
              <th>方向</th>
              <th>子流程字段</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <tr v-for="(r, i) in rows" :key="i">
              <td>
                <select v-model="r.parentField">
                  <option value="">父字段</option>
                  <option
                    v-for="f in parentOpts()"
                    :key="f.fieldCode"
                    :value="f.fieldCode"
                  >
                    {{ f.label || f.fieldCode }}
                  </option>
                </select>
              </td>
              <td>
                <select v-model="r.direction">
                  <option value="parentToChild">父 → 子</option>
                  <option value="childToParent">子 → 父</option>
                  <option value="both">双向</option>
                </select>
              </td>
              <td>
                <select v-model="r.childField">
                  <option value="">子字段</option>
                  <option
                    v-for="f in childOpts()"
                    :key="f.fieldCode"
                    :value="f.fieldCode"
                  >
                    {{ f.label || f.fieldCode }}
                  </option>
                </select>
              </td>
              <td>
                <button type="button" class="del" @click="remove(i)">删除</button>
              </td>
            </tr>
          </tbody>
        </table>
        <button type="button" class="add" @click="add">添加映射</button>
      </div>
      <footer>
        <button type="button" @click="close">取消</button>
        <button type="button" class="primary" @click="ok">确定</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.sd-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  background: rgba(31, 35, 41, 0.45);
}
.sd-modal__card {
  width: min(640px, 94vw);
  background: var(--sd-color-bg, #fff);
  border-radius: 8px;
}
header,
footer {
  display: flex;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e6eb;
}
footer {
  border-bottom: 0;
  border-top: 1px solid #e5e6eb;
  justify-content: flex-end;
  gap: 8px;
}
.sd-modal__body {
  padding: 12px 16px;
}
.tip {
  margin: 0 0 12px;
  color: #8f959e;
  font-size: 12px;
  line-height: 1.5;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  margin-bottom: 10px;
}
th,
td {
  padding: 6px 4px;
  text-align: left;
  border-bottom: 1px solid #e5e6eb;
}
th {
  color: #646a73;
  font-weight: 520;
}
select {
  width: 100%;
  height: 28px;
  box-sizing: border-box;
  border: 1px solid #e5e6eb;
  border-radius: 3px;
  padding: 0 6px;
  font: inherit;
}
.del {
  border: none;
  background: transparent;
  color: #f54a45;
  cursor: pointer;
  font-size: 12px;
}
.add {
  width: 100%;
  height: 32px;
  border: 1px dashed #2d7bff;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: #2d7bff;
  cursor: pointer;
}
footer button,
header button {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
}
footer button.primary {
  background: #2d7bff;
  border-color: #2d7bff;
  color: #fff;
}
header button {
  border: none;
  font-size: 18px;
}
</style>
