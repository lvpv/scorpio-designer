<script setup>
import { computed, inject } from 'vue'
import leaveSample from '../../../../fixtures/form-leave.schema.json'
import { flowKey } from '@forge/designer-core'
import { useFlowCatalog } from '../useFlowCatalog.js'

const props = defineProps({
  /** task | circulate — 抄送仅可见/打印/下载 */
  mode: { type: String, default: 'task' },
})

const flow = inject(flowKey)
const { forms } = useFlowCatalog()
const isCirculate = computed(() => props.mode === 'circulate')

/** 氚云 DataItems 打印相关行（docs/12 §6.1） */
const PRINT_EXTRA = [
  { code: 'PrintCompanyName', label: '公司名称', printOnly: true },
  { code: 'PrintComment', label: '审批意见', printOnly: true },
  { code: 'Printer', label: '打印人', printOnly: true },
  { code: 'PrintTime', label: '打印时间', printOnly: true },
  { code: 'PrintQrCode', label: '二维码', printOnly: true },
]

const fieldRows = computed(() => {
  const key = flow.selected?.config?.formKey || flow.model.settings.formKey
  const form = forms.value.find(item => item.formKey === key)
  const base = form?.fields?.length
    ? form.fields.map(item => ({
      code: item.fieldCode,
      label: item.label || item.fieldCode,
      printOnly: false,
    }))
    : (leaveSample.components || []).map(item => ({
      code: item.fieldBinding?.fieldCode || item.id,
      label: item.label || item.fieldBinding?.fieldCode || item.id,
      printOnly: false,
    }))
  const rows = [...base, ...PRINT_EXTRA]
  const list = flow.selected?.config?.formFieldPermissions || []
  const index = new Map(list.map(item => [item.fieldCode, item]))
  return rows.map((row) => {
    const hit = index.get(row.code)
    return {
      code: row.code,
      label: row.label,
      printOnly: !!row.printOnly,
      visible: hit ? hit.visible !== false : true,
      editable: row.printOnly ? false : (hit ? !!hit.editable : false),
      required: row.printOnly ? false : (hit ? !!hit.required : false),
      printable: hit ? hit.printable !== false : true,
      downloadable: hit ? !!hit.downloadable : false,
      trackVisible: hit ? !!hit.trackVisible : false,
    }
  })
})

const formRows = computed(() => fieldRows.value.filter(r => !r.printOnly))
const printRows = computed(() => fieldRows.value.filter(r => r.printOnly))

function ensureRow(code, label) {
  const node = flow.selected
  if (!Array.isArray(node.config.formFieldPermissions))
    node.config.formFieldPermissions = []
  let row = node.config.formFieldPermissions.find(item => item.fieldCode === code)
  if (!row) {
    row = {
      fieldCode: code,
      label,
      visible: true,
      editable: false,
      required: false,
      printable: true,
      downloadable: false,
      trackVisible: false,
    }
    node.config.formFieldPermissions.push(row)
  }
  return row
}

function patchPerm(code, key, value) {
  const node = flow.selected
  if (!node)
    return
  const meta = fieldRows.value.find(r => r.code === code)
  if (meta?.printOnly && (key === 'editable' || key === 'required'))
    return
  flow.commitBefore()
  const row = ensureRow(code, meta?.label || code)
  row[key] = value
  if (key === 'editable' && !value)
    row.required = false
}

function toggleAll(key, value) {
  flow.commitBefore()
  for (const row of fieldRows.value) {
    if (row.printOnly && (key === 'editable' || key === 'required'))
      continue
    const r = ensureRow(row.code, row.label)
    r[key] = value
    if (key === 'editable' && !value)
      r.required = false
  }
}

const allChecked = computed(() => {
  const rows = fieldRows.value
  if (!rows.length)
    return false
  if (isCirculate.value)
    return rows.every(r => r.visible && r.printable)
  return rows.every(r => r.visible)
})

function toggleSelectAll(checked) {
  toggleAll('visible', checked)
  toggleAll('printable', checked)
}
</script>

<template>
  <div v-if="flow.selected" class="perm">
    <h3>操作权限</h3>
    <table>
      <thead>
        <tr>
          <th class="field">
            <n-checkbox :checked="allChecked" @update:checked="toggleSelectAll">全选</n-checkbox>
          </th>
          <th><button type="button" @click="toggleAll('visible', true)">可见</button></th>
          <th v-if="!isCirculate"><button type="button" @click="toggleAll('editable', true)">可写</button></th>
          <th v-if="!isCirculate"><button type="button" @click="toggleAll('required', true)">必填</button></th>
          <th><button type="button" @click="toggleAll('printable', true)">打印</button></th>
          <th><button type="button" @click="toggleAll('downloadable', true)">下载</button></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in formRows" :key="row.code">
          <td class="field">
            <strong>{{ row.label }}</strong>
          </td>
          <td><n-checkbox :checked="row.visible" @update:checked="v => patchPerm(row.code, 'visible', v)" /></td>
          <td v-if="!isCirculate"><n-checkbox :checked="row.editable" @update:checked="v => patchPerm(row.code, 'editable', v)" /></td>
          <td v-if="!isCirculate">
            <n-checkbox
              :checked="row.required"
              :disabled="!row.editable"
              @update:checked="v => patchPerm(row.code, 'required', v)"
            />
          </td>
          <td><n-checkbox :checked="row.printable" @update:checked="v => patchPerm(row.code, 'printable', v)" /></td>
          <td><n-checkbox :checked="row.downloadable" @update:checked="v => patchPerm(row.code, 'downloadable', v)" /></td>
        </tr>
        <tr v-if="printRows.length" class="sep">
          <td :colspan="isCirculate ? 4 : 6">打印相关</td>
        </tr>
        <tr v-for="row in printRows" :key="row.code" class="print-row">
          <td class="field">
            <strong>{{ row.label }}</strong>
          </td>
          <td><n-checkbox :checked="row.visible" @update:checked="v => patchPerm(row.code, 'visible', v)" /></td>
          <td v-if="!isCirculate"><n-checkbox :checked="false" disabled /></td>
          <td v-if="!isCirculate"><n-checkbox :checked="false" disabled /></td>
          <td><n-checkbox :checked="row.printable" @update:checked="v => patchPerm(row.code, 'printable', v)" /></td>
          <td><n-checkbox :checked="row.downloadable" @update:checked="v => patchPerm(row.code, 'downloadable', v)" /></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.perm { display: flex; flex-direction: column; gap: 8px; }
h3 { margin: 0; font-size: 13px; font-weight: 560; }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td {
  padding: 7px 4px;
  border-bottom: 1px solid var(--line);
  text-align: center;
  vertical-align: middle;
}
th.field, td.field { text-align: left; }
th button {
  border: 0;
  background: transparent;
  color: var(--accent);
  cursor: pointer;
  font: inherit;
}
td strong { font-weight: 520; }
.sep td {
  text-align: left;
  color: var(--text-tertiary);
  font-size: 11px;
  background: #fafbfc;
  padding: 6px 4px;
  border-bottom: 1px solid var(--line);
}
.print-row td.field strong {
  color: var(--text-secondary);
  font-weight: 480;
}
</style>
