<script setup lang="ts">
/**
 * 操作权限矩阵（对齐验证仓 ApproverPermissionForm / 氚云 docs/12 §6.1）
 */
import { computed, inject } from 'vue'
import { flowDesignerKey } from '../keys'

type Perm = {
  fieldCode: string
  label: string
  printOnly?: boolean
  visible?: boolean
  editable?: boolean
  required?: boolean
  printable?: boolean
  downloadable?: boolean
}

const props = defineProps<{ mode?: 'task' | 'circulate' }>()
const ctx = inject(flowDesignerKey)!
const node = computed(() => ctx.selectedNode.value)
const isCirculate = computed(() => props.mode === 'circulate')

const PRINT_EXTRA: Perm[] = [
  { fieldCode: 'PrintCompanyName', label: '公司名称', printOnly: true },
  { fieldCode: 'PrintComment', label: '审批意见', printOnly: true },
  { fieldCode: 'Printer', label: '打印人', printOnly: true },
  { fieldCode: 'PrintTime', label: '打印时间', printOnly: true },
  { fieldCode: 'PrintQrCode', label: '二维码', printOnly: true },
]

const DEMO_FIELDS: Perm[] = [
  { fieldCode: 'Title', label: '标题' },
  { fieldCode: 'Amount', label: '金额' },
  { fieldCode: 'Attachment', label: '附件' },
]

const fieldRows = computed((): Perm[] => {
  const list = (node.value?.props?.formFieldPermissions as Perm[]) || []
  const index = new Map(list.map((i) => [i.fieldCode, i]))
  const base = DEMO_FIELDS.map((row) => {
    const hit = index.get(row.fieldCode)
    return {
      ...row,
      printOnly: false,
      visible: hit ? hit.visible !== false : true,
      editable: hit ? !!hit.editable : false,
      required: hit ? !!hit.required : false,
      printable: hit ? hit.printable !== false : true,
      downloadable: hit ? !!hit.downloadable : false,
    }
  })
  const prints = PRINT_EXTRA.map((row) => {
    const hit = index.get(row.fieldCode)
    return {
      ...row,
      visible: hit ? hit.visible !== false : true,
      editable: false,
      required: false,
      printable: hit ? hit.printable !== false : true,
      downloadable: hit ? !!hit.downloadable : false,
    }
  })
  return [...base, ...prints]
})

const formRows = computed(() => fieldRows.value.filter((r) => !r.printOnly))
const printRows = computed(() => fieldRows.value.filter((r) => r.printOnly))

function commitList(next: Perm[]) {
  if (!node.value) return
  ctx.patchNodeProps(
    node.value.id,
    { formFieldPermissions: next },
    { commit: true },
  )
}

function ensureAll(): Perm[] {
  return fieldRows.value.map((r) => ({ ...r }))
}

function patchPerm(code: string, key: keyof Perm, value: boolean) {
  const meta = fieldRows.value.find((r) => r.fieldCode === code)
  if (meta?.printOnly && (key === 'editable' || key === 'required')) return
  const next = ensureAll()
  const row = next.find((r) => r.fieldCode === code)!
  ;(row as Record<string, unknown>)[key] = value
  if (key === 'editable' && !value) row.required = false
  commitList(next)
}

function toggleAll(key: keyof Perm, value: boolean) {
  const next = ensureAll()
  for (const row of next) {
    if (row.printOnly && (key === 'editable' || key === 'required')) continue
    ;(row as Record<string, unknown>)[key] = value
    if (key === 'editable' && !value) row.required = false
  }
  commitList(next)
}

const allChecked = computed(() => {
  const rows = fieldRows.value
  if (!rows.length) return false
  if (isCirculate.value) return rows.every((r) => r.visible && r.printable)
  return rows.every((r) => r.visible)
})

function toggleSelectAll(checked: boolean) {
  toggleAll('visible', checked)
  toggleAll('printable', checked)
}
</script>

<template>
  <div class="perm">
    <h3>操作权限</h3>
    <table>
      <thead>
        <tr>
          <th class="field">
            <label>
              <input
                type="checkbox"
                :checked="allChecked"
                @change="
                  toggleSelectAll(($event.target as HTMLInputElement).checked)
                "
              />
              全选
            </label>
          </th>
          <th>
            <button type="button" @click="toggleAll('visible', true)">可见</button>
          </th>
          <th v-if="!isCirculate">
            <button type="button" @click="toggleAll('editable', true)">可写</button>
          </th>
          <th v-if="!isCirculate">
            <button type="button" @click="toggleAll('required', true)">必填</button>
          </th>
          <th>
            <button type="button" @click="toggleAll('printable', true)">打印</button>
          </th>
          <th>
            <button type="button" @click="toggleAll('downloadable', true)">下载</button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in formRows" :key="row.fieldCode">
          <td class="field"><strong>{{ row.label }}</strong></td>
          <td>
            <input
              type="checkbox"
              :checked="row.visible"
              @change="
                patchPerm(
                  row.fieldCode,
                  'visible',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
          <td v-if="!isCirculate">
            <input
              type="checkbox"
              :checked="row.editable"
              @change="
                patchPerm(
                  row.fieldCode,
                  'editable',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
          <td v-if="!isCirculate">
            <input
              type="checkbox"
              :checked="row.required"
              :disabled="!row.editable"
              @change="
                patchPerm(
                  row.fieldCode,
                  'required',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
          <td>
            <input
              type="checkbox"
              :checked="row.printable"
              @change="
                patchPerm(
                  row.fieldCode,
                  'printable',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
          <td>
            <input
              type="checkbox"
              :checked="row.downloadable"
              @change="
                patchPerm(
                  row.fieldCode,
                  'downloadable',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
        </tr>
        <tr class="sep">
          <td colspan="6">打印相关</td>
        </tr>
        <tr v-for="row in printRows" :key="row.fieldCode">
          <td class="field">{{ row.label }}</td>
          <td>
            <input
              type="checkbox"
              :checked="row.visible"
              @change="
                patchPerm(
                  row.fieldCode,
                  'visible',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
          <td v-if="!isCirculate" />
          <td v-if="!isCirculate" />
          <td>
            <input
              type="checkbox"
              :checked="row.printable"
              @change="
                patchPerm(
                  row.fieldCode,
                  'printable',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
          <td>
            <input
              type="checkbox"
              :checked="row.downloadable"
              @change="
                patchPerm(
                  row.fieldCode,
                  'downloadable',
                  ($event.target as HTMLInputElement).checked,
                )
              "
            />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.perm {
  margin-bottom: 12px;
}
h3 {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 600;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
th,
td {
  border: 1px solid #e5e6eb;
  padding: 4px 6px;
  text-align: center;
}
th.field,
td.field {
  text-align: left;
  min-width: 72px;
}
th {
  background: #f7f8fa;
  color: #646a73;
  font-weight: 600;
}
th button {
  border: none;
  background: transparent;
  color: #2d7bff;
  cursor: pointer;
  font: inherit;
  padding: 0;
}
.sep td {
  background: #fafafa;
  color: #8f959e;
  text-align: left;
  font-weight: 600;
}
label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin: 0;
}
</style>
