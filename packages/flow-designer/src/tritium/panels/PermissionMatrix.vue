<script setup lang="ts">
/**
 * 操作权限矩阵（对齐验证仓 ApproverPermissionForm / 氚云 docs/12 §6.1）
 * 控件与表单属性面板一致：SdCheckbox + --sd-* token
 */
import { computed, inject } from 'vue'
import { SdCheckbox } from '@scorpio/designer-ui'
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
  const catalogFields =
    (() => {
      const key =
        String(node.value?.props?.formKey || '') ||
        String(ctx.schema.value.settings?.formKey || '')
      const form = ctx.catalog.forms.find((f) => f.formKey === key)
      return (form?.fields || []).map((f) => ({
        fieldCode: f.code,
        label: f.name,
      }))
    })() || []
  const baseSrc = catalogFields.length ? catalogFields : DEMO_FIELDS
  const base = baseSrc.map((row) => {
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
  <div class="sd-perm">
    <h3 class="sd-flow-panel__h">操作权限</h3>
    <div class="sd-perm__table-wrap">
      <table class="sd-perm__table">
        <thead>
          <tr>
            <th class="sd-perm__field">
              <SdCheckbox
                :model-value="allChecked"
                label="全选"
                @update:model-value="toggleSelectAll"
              />
            </th>
            <th>
              <button type="button" class="sd-perm__col" @click="toggleAll('visible', true)">
                可见
              </button>
            </th>
            <th v-if="!isCirculate">
              <button type="button" class="sd-perm__col" @click="toggleAll('editable', true)">
                可写
              </button>
            </th>
            <th v-if="!isCirculate">
              <button type="button" class="sd-perm__col" @click="toggleAll('required', true)">
                必填
              </button>
            </th>
            <th>
              <button type="button" class="sd-perm__col" @click="toggleAll('printable', true)">
                打印
              </button>
            </th>
            <th>
              <button
                type="button"
                class="sd-perm__col"
                @click="toggleAll('downloadable', true)"
              >
                下载
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in formRows" :key="row.fieldCode">
            <td class="sd-perm__field">
              <strong>{{ row.label }}</strong>
            </td>
            <td>
              <SdCheckbox
                :model-value="!!row.visible"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'visible', v)"
              />
            </td>
            <td v-if="!isCirculate">
              <SdCheckbox
                :model-value="!!row.editable"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'editable', v)"
              />
            </td>
            <td v-if="!isCirculate">
              <SdCheckbox
                :model-value="!!row.required"
                :disabled="!row.editable"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'required', v)"
              />
            </td>
            <td>
              <SdCheckbox
                :model-value="!!row.printable"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'printable', v)"
              />
            </td>
            <td>
              <SdCheckbox
                :model-value="!!row.downloadable"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'downloadable', v)"
              />
            </td>
          </tr>
          <tr class="sd-perm__sep">
            <td :colspan="isCirculate ? 4 : 6">打印相关</td>
          </tr>
          <tr v-for="row in printRows" :key="row.fieldCode">
            <td class="sd-perm__field">{{ row.label }}</td>
            <td>
              <SdCheckbox
                :model-value="!!row.visible"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'visible', v)"
              />
            </td>
            <td v-if="!isCirculate" />
            <td v-if="!isCirculate" />
            <td>
              <SdCheckbox
                :model-value="!!row.printable"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'printable', v)"
              />
            </td>
            <td>
              <SdCheckbox
                :model-value="!!row.downloadable"
                @update:model-value="(v) => patchPerm(row.fieldCode, 'downloadable', v)"
              />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.sd-perm {
  margin: 4px 0 14px;
}

.sd-perm__table-wrap {
  overflow: auto;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
}

.sd-perm__table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--sd-font-size-sm, 12px);
  color: var(--sd-color-fg, #1f2329);
}

.sd-perm__table th,
.sd-perm__table td {
  border-bottom: 1px solid var(--sd-color-divider, #eff0f1);
  border-right: 1px solid var(--sd-color-divider, #eff0f1);
  padding: 8px 6px;
  text-align: center;
  vertical-align: middle;
}

.sd-perm__table th:last-child,
.sd-perm__table td:last-child {
  border-right: 0;
}

.sd-perm__table tbody tr:last-child td {
  border-bottom: 0;
}

.sd-perm__field {
  text-align: left !important;
  min-width: 72px;
  padding-left: 10px !important;
  color: var(--sd-color-fg, #1f2329);
}

.sd-perm__table thead th {
  background: var(--sd-color-surface, #f7f8fa);
  color: var(--sd-color-secondary, #646a73);
  font-weight: 600;
  white-space: nowrap;
}

.sd-perm__col {
  border: none;
  background: transparent;
  color: var(--sd-color-primary, #2d7bff);
  cursor: pointer;
  font: inherit;
  font-weight: 600;
  padding: 0;
}

.sd-perm__col:hover {
  color: var(--sd-color-primary-hover, var(--sd-color-primary, #2d7bff));
  text-decoration: underline;
}

.sd-perm__sep td {
  background: var(--sd-color-surface, #fafafa);
  color: var(--sd-color-muted, #8f959e);
  text-align: left !important;
  font-weight: 600;
  padding-left: 10px !important;
}

.sd-perm__table :deep(.sd-checkbox) {
  --sd-checkbox-size: 16px;
  justify-content: center;
}

.sd-perm__field :deep(.sd-checkbox) {
  justify-content: flex-start;
}
</style>
