<script setup lang="ts">
/**
 * 子表运行态（预览）— 对齐氚云填写态 / 验证仓 SubTableRuntime
 * 空态+ / 工具栏 CRUD / 行拖拽 / 全屏 / 抽屉 / 筛选排序分页 / CSV
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import type { FormFieldNode } from '@scorpio/designer-core'
import { SdIcon, SdPagination, SdSelectControl, SdTextControl } from '@scorpio/designer-ui'
import SubTableCell from './SubTableCell.vue'
import SubTableRowDrawer from './SubTableRowDrawer.vue'
import type { SubTableRow } from './SubTableRowDrawer.vue'
import { gridColStyle, gridColWidthPx } from './subTableColWidth'
import {
  anyColumnHasSummary,
  summarizeColumn,
} from './columnSummary'
import './subTableControl.css'

const props = withDefaults(
  defineProps<{
    label?: string
    columns?: FormFieldNode[]
    showCheck?: boolean
    showSeq?: boolean
    /** 窄屏/手机：每行卡片，字段纵向排列 */
    compact?: boolean
    /** 表单值：行对象数组（列 code → 值）；不含内部行 id */
    modelValue?: Record<string, unknown>[] | null
  }>(),
  {
    label: '子表',
    columns: () => [],
    showCheck: true,
    showSeq: true,
    compact: false,
    modelValue: null,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>[]]
}>()

let rowSeq = 1
function uid() {
  return `r_${Date.now().toString(36)}_${rowSeq++}`
}

function emptyValues(): Record<string, unknown> {
  const values: Record<string, unknown> = {}
  for (const col of props.columns || []) values[col.code] = null
  return values
}

function createRow(values?: Record<string, unknown>): SubTableRow {
  return { id: uid(), values: { ...emptyValues(), ...(values || {}) } }
}

function rowsFromModel(list: Record<string, unknown>[] | null | undefined): SubTableRow[] {
  if (!Array.isArray(list) || !list.length) return []
  return list.map((item) => createRow(item && typeof item === 'object' ? item : {}))
}

function modelFromRows(list: SubTableRow[]): Record<string, unknown>[] {
  return list.map((row) => ({ ...row.values }))
}

const collapsed = ref(false)
const rows = ref<SubTableRow[]>(rowsFromModel(props.modelValue))
const selectedIds = ref<string[]>([])
const widthOverrides = ref<Record<string, number>>({})
const filterFieldId = ref('')
const filterKeyword = ref('')
const sortKey = ref('')
const sortDir = ref<'asc' | 'desc'>('asc')
const page = ref(1)
const pageSize = ref(10)
const fullscreen = ref(false)
const drawerShow = ref(false)
const drawerRowId = ref('')
const importInput = ref<HTMLInputElement | null>(null)
const moreOpenId = ref('')
const moreMenuStyle = ref<Record<string, string>>({})
const moreAnchorEl = ref<HTMLElement | null>(null)
const showIndexCol = computed(() => props.showCheck || props.showSeq)
/** 避免 model ↔ rows 双向回写死循环 */
let syncingFromModel = false

const moreOpenRow = computed(
  () => rows.value.find((r) => r.id === moreOpenId.value) || null,
)

function emitModel() {
  if (syncingFromModel) return
  emit('update:modelValue', modelFromRows(rows.value))
}

watch(
  rows,
  () => {
    emitModel()
  },
  { deep: true },
)

watch(
  () => props.modelValue,
  (next) => {
    const nextList = Array.isArray(next) ? next : []
    const cur = modelFromRows(rows.value)
    if (JSON.stringify(cur) === JSON.stringify(nextList)) return
    syncingFromModel = true
    rows.value = rowsFromModel(nextList)
    selectedIds.value = []
    queueMicrotask(() => {
      syncingFromModel = false
    })
  },
)

const moreOptions = [
  { label: '清空行数据', key: 'clear' },
  { label: '在上面添加行', key: 'insertAbove' },
  { label: '在下面添加行', key: 'insertBelow' },
  { label: '删除', key: 'delete' },
] as const

const filterOptions = computed(() =>
  (props.columns || []).map((col) => ({
    label: col.label || '未命名',
    value: col.code,
  })),
)

const filteredRows = computed(() => {
  let list = [...rows.value]
  const fid = filterFieldId.value
  const kw = String(filterKeyword.value || '').trim().toLowerCase()
  if (fid && kw) {
    list = list.filter((row) => {
      const raw = row.values?.[fid]
      return String(raw ?? '').toLowerCase().includes(kw)
    })
  }
  const sk = sortKey.value
  if (sk) {
    list.sort((a, b) => {
      const as = a.values?.[sk] == null ? '' : String(a.values?.[sk])
      const bs = b.values?.[sk] == null ? '' : String(b.values?.[sk])
      const cmp = as.localeCompare(bs, 'zh')
      return sortDir.value === 'asc' ? cmp : -cmp
    })
  }
  return list
})

const total = computed(() => filteredRows.value.length)
const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)))
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return filteredRows.value.slice(start, start + pageSize.value)
})

const pageDraggable = computed({
  get: () => pagedRows.value,
  set: (nextPageRows: SubTableRow[]) => {
    const start = (page.value - 1) * pageSize.value
    const before = filteredRows.value.slice(0, start)
    const after = filteredRows.value.slice(start + pagedRows.value.length)
    const newFiltered = [...before, ...nextPageRows, ...after]
    const filteredIdSet = new Set(filteredRows.value.map((r) => r.id))
    const untouched = rows.value.filter((r) => !filteredIdSet.has(r.id))
    const map = new Map(rows.value.map((r) => [r.id, r]))
    rows.value = [
      ...newFiltered.map((r) => map.get(r.id)).filter(Boolean) as SubTableRow[],
      ...untouched,
    ]
  },
})

const selectedCount = computed(() => selectedIds.value.length)
const allPageSelected = computed(() => {
  const list = pagedRows.value
  return list.length > 0 && list.every((r) => selectedIds.value.includes(r.id))
})
const somePageSelected = computed(() => {
  const list = pagedRows.value
  return list.some((r) => selectedIds.value.includes(r.id)) && !allPageSelected.value
})

const drawerRow = computed(() => rows.value.find((r) => r.id === drawerRowId.value) || null)
const drawerIndex = computed(() => filteredRows.value.findIndex((r) => r.id === drawerRowId.value))
const canPrev = computed(() => drawerIndex.value > 0)
const canNext = computed(
  () => drawerIndex.value >= 0 && drawerIndex.value < filteredRows.value.length - 1,
)

/** 列汇总：对全部行（筛选后）聚合，不按页 */
const showSummaryRow = computed(() =>
  anyColumnHasSummary(props.columns || []),
)
const summaryCells = computed(() => {
  const model = modelFromRows(rows.value)
  return (props.columns || []).map((col) => summarizeColumn(model, col))
})

watch(total, () => {
  if (page.value > pageCount.value) page.value = pageCount.value
})

watch(
  () => props.columns?.map((c) => c.code).join(','),
  () => {
    for (const row of rows.value) {
      row.values = { ...emptyValues(), ...row.values }
    }
  },
)

function colWidth(col: FormFieldNode) {
  return gridColWidthPx(col, widthOverrides.value)
}
function colStyle(col: FormFieldNode) {
  return gridColStyle(col, widthOverrides.value)
}
function setCellValue(row: SubTableRow, colCode: string, value: unknown) {
  row.values = { ...row.values, [colCode]: value }
}
function addRow(atIndex?: number) {
  const row = createRow()
  const idx = typeof atIndex === 'number' ? atIndex : -1
  if (idx >= 0) rows.value.splice(idx, 0, row)
  else rows.value.push(row)
  nextTick(() => {
    page.value = pageCount.value
  })
  return row
}
function removeRows(ids: string[]) {
  const set = new Set(ids)
  rows.value = rows.value.filter((r) => !set.has(r.id))
  selectedIds.value = selectedIds.value.filter((id) => !set.has(id))
  if (drawerRowId.value && set.has(drawerRowId.value)) {
    drawerShow.value = false
    drawerRowId.value = ''
  }
}
function toggleSelectAll(checked: boolean) {
  const pageIds = pagedRows.value.map((r) => r.id)
  if (checked) selectedIds.value = [...new Set([...selectedIds.value, ...pageIds])]
  else {
    const drop = new Set(pageIds)
    selectedIds.value = selectedIds.value.filter((id) => !drop.has(id))
  }
}
function toggleSelect(id: string, checked: boolean) {
  if (checked) {
    if (!selectedIds.value.includes(id)) selectedIds.value = [...selectedIds.value, id]
  } else selectedIds.value = selectedIds.value.filter((x) => x !== id)
}
function batchDelete() {
  if (!selectedIds.value.length) return
  removeRows([...selectedIds.value])
}
function copyRow(row: SubTableRow) {
  const idx = rows.value.findIndex((r) => r.id === row.id)
  rows.value.splice(idx + 1, 0, createRow({ ...row.values }))
}
function clearRow(row: SubTableRow) {
  row.values = emptyValues()
}
function placeMoreMenu(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  const menuW = 148
  const menuH = moreOptions.length * 32 + 8
  let left = Math.round(rect.right - menuW)
  if (left < 8) left = 8
  if (left + menuW > window.innerWidth - 8) {
    left = Math.max(8, window.innerWidth - menuW - 8)
  }
  // Teleport 到 body 后可溢出表格；仅按视口决定上/下展开
  const spaceBelow = window.innerHeight - rect.bottom
  const spaceAbove = rect.top
  const openUp = spaceBelow < menuH + 8 && spaceAbove > spaceBelow
  moreMenuStyle.value = openUp
    ? {
        position: 'fixed',
        left: `${left}px`,
        top: 'auto',
        bottom: `${Math.round(window.innerHeight - rect.top + 4)}px`,
        zIndex: '5200',
        minWidth: `${menuW}px`,
      }
    : {
        position: 'fixed',
        left: `${left}px`,
        top: `${Math.round(rect.bottom + 4)}px`,
        bottom: 'auto',
        zIndex: '5200',
        minWidth: `${menuW}px`,
      }
}

function closeMoreMenu() {
  moreOpenId.value = ''
  moreAnchorEl.value = null
}

function toggleMore(e: MouseEvent, rowId: string) {
  e.stopPropagation()
  if (moreOpenId.value === rowId) {
    closeMoreMenu()
    return
  }
  const el = e.currentTarget as HTMLElement
  moreAnchorEl.value = el
  moreOpenId.value = rowId
  nextTick(() => placeMoreMenu(el))
}

function onMoreSelect(key: string, row: SubTableRow) {
  closeMoreMenu()
  const idx = rows.value.findIndex((r) => r.id === row.id)
  if (key === 'clear') clearRow(row)
  else if (key === 'insertAbove') addRow(idx)
  else if (key === 'insertBelow') addRow(idx + 1)
  else if (key === 'delete') removeRows([row.id])
}

function onMoreDocPointer(e: Event) {
  if (!moreOpenId.value) return
  const t = e.target as Node | null
  if (moreAnchorEl.value?.contains(t)) return
  const menu = document.querySelector('.st-more__menu')
  if (menu?.contains(t as Node)) return
  closeMoreMenu()
}

function onMoreReposition() {
  if (!moreOpenId.value || !moreAnchorEl.value) return
  placeMoreMenu(moreAnchorEl.value)
}
function openDrawer(row: SubTableRow) {
  drawerRowId.value = row.id
  drawerShow.value = true
}
function drawerPrev() {
  if (!canPrev.value) return
  drawerRowId.value = filteredRows.value[drawerIndex.value - 1]!.id
}
function drawerNext() {
  if (!canNext.value) return
  drawerRowId.value = filteredRows.value[drawerIndex.value + 1]!.id
}
function toggleSort() {
  const sk = filterFieldId.value || props.columns?.[0]?.code || ''
  if (!sk) return
  if (sortKey.value !== sk) {
    sortKey.value = sk
    sortDir.value = 'asc'
    return
  }
  sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
}
function resetWidths() {
  widthOverrides.value = {}
}
function startColResize(event: PointerEvent, col: FormFieldNode) {
  event.preventDefault()
  event.stopPropagation()
  const startX = event.clientX
  const startW = colWidth(col)
  const onMove = (ev: PointerEvent) => {
    const next = Math.min(640, Math.max(80, Math.round(startW + (ev.clientX - startX))))
    widthOverrides.value = { ...widthOverrides.value, [col.code]: next }
  }
  const onUp = () => {
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }
  window.addEventListener('pointermove', onMove)
  window.addEventListener('pointerup', onUp)
}
function toggleFullscreen() {
  fullscreen.value = !fullscreen.value
}
function onKeydown(e: KeyboardEvent) {
  if (e.key !== 'Escape') return
  if (moreOpenId.value) {
    closeMoreMenu()
    return
  }
  if (fullscreen.value) fullscreen.value = false
}
onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('mousedown', onMoreDocPointer, true)
  window.addEventListener('resize', onMoreReposition)
  window.addEventListener('scroll', onMoreReposition, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('mousedown', onMoreDocPointer, true)
  window.removeEventListener('resize', onMoreReposition)
  window.removeEventListener('scroll', onMoreReposition, true)
})

function csvEscape(v: unknown) {
  const s = v == null ? '' : String(v)
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}
function exportCsv() {
  const cols = props.columns || []
  const header = cols.map((c) => csvEscape(c.label || c.code)).join(',')
  const lines = rows.value.map((row) =>
    cols.map((c) => csvEscape(row.values?.[c.code])).join(','),
  )
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.label || '子表'}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
function triggerImport() {
  importInput.value?.click()
}
function parseCsvLine(line: string) {
  const out: string[] = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]!
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'
        i += 1
      } else if (ch === '"') inQ = false
      else cur += ch
    } else if (ch === '"') inQ = true
    else if (ch === ',') {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out
}
function onImportFile(ev: Event) {
  const input = ev.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    const text = String(reader.result || '')
    const lines = text.split(/\r?\n/).filter((l) => l.trim())
    if (lines.length <= 1) return
    const cols = props.columns || []
    for (let i = 1; i < lines.length; i += 1) {
      const cells = parseCsvLine(lines[i]!)
      const values = emptyValues()
      cols.forEach((col, idx) => {
        values[col.code] = cells[idx] ?? null
      })
      rows.value.push(createRow(values))
    }
  }
  reader.readAsText(file)
}
const displayIndex = (row: SubTableRow) => {
  const idx = filteredRows.value.findIndex((r) => r.id === row.id)
  return idx >= 0 ? idx + 1 : ''
}
</script>

<template>
  <div class="st-runtime" :class="{ 'is-fullscreen': fullscreen, 'is-collapsed': collapsed }">
    <div class="st-runtime__title" @click="collapsed = !collapsed">
      <span>{{ label || '子表' }}</span>
      <SdIcon :name="collapsed ? 'chevronDown' : 'chevronUp'" :size="14" />
    </div>

    <template v-if="!collapsed">
      <div class="st-runtime__toolbar">
        <div class="st-runtime__toolbar-left">
          <div class="st-runtime__actions">
            <button type="button" class="st-btn primary" @click="addRow()">
              <SdIcon name="plus" :size="14" /> 新增
            </button>
            <button type="button" class="st-btn" @click="triggerImport">
              <SdIcon name="fileUpload" :size="14" /> 导入
            </button>
            <button type="button" class="st-btn" :disabled="!rows.length" @click="exportCsv">
              <SdIcon name="download" :size="14" /> 导出
            </button>
            <button type="button" class="st-btn" :disabled="!selectedCount" @click="batchDelete">
              <SdIcon name="trash" :size="14" /> 删除
            </button>
          </div>
          <div class="st-runtime__filters st-ctrl-scope">
            <div class="st-filter">
              <SdSelectControl
                v-model="filterFieldId"
                size="sm"
                clearable
                placeholder="选择筛选字段"
                :options="filterOptions"
              />
            </div>
            <div v-if="filterFieldId" class="st-filter-kw">
              <SdTextControl
                v-model="filterKeyword"
                size="sm"
                placeholder="输入筛选内容"
              />
            </div>
          </div>
        </div>
        <div class="st-runtime__toolbar-right">
          <button type="button" class="st-icon-btn" title="排序" @click="toggleSort">
            <SdIcon name="sort" :size="15" />
          </button>
          <button
            type="button"
            class="st-icon-btn"
            :title="fullscreen ? '退出全屏' : '全屏'"
            @click="toggleFullscreen"
          >
            <SdIcon :name="fullscreen ? 'collapse' : 'expand'" :size="15" />
          </button>
          <button type="button" class="st-icon-btn" title="恢复默认宽度" @click="resetWidths">
            <SdIcon name="resetWidth" :size="15" />
          </button>
        </div>
        <input
          ref="importInput"
          type="file"
          accept=".csv,text/csv"
          class="st-file"
          @change="onImportFile"
        />
      </div>

      <div v-if="compact" class="st-runtime__stack">
        <draggable
          v-model="pageDraggable"
          class="st-stack-list"
          item-key="id"
          handle=".st-stack-card__drag"
          :animation="160"
        >
          <template #item="{ element: row }">
            <div
              class="st-stack-card"
              :class="{ 'is-selected': selectedIds.includes(row.id) }"
            >
              <div class="st-stack-card__head">
                <div class="st-stack-card__meta">
                  <span
                    v-if="showSeq"
                    class="st-stack-card__drag st-drag"
                    title="拖拽排序"
                  >
                    <i class="st-drag__grip" aria-hidden="true">
                      <i /><i /><i /><i /><i /><i />
                    </i>
                  </span>
                  <span v-if="showSeq" class="st-stack-card__seq">{{
                    displayIndex(row)
                  }}</span>
                  <input
                    v-if="showCheck"
                    type="checkbox"
                    :checked="selectedIds.includes(row.id)"
                    @change="
                      toggleSelect(
                        row.id,
                        ($event.target as HTMLInputElement).checked,
                      )
                    "
                  />
                </div>
                <div class="st-stack-card__ops">
                  <button type="button" class="st-link" @click="openDrawer(row)">
                    展开
                  </button>
                  <button type="button" class="st-link" @click="copyRow(row)">
                    复制
                  </button>
                  <button
                    type="button"
                    class="st-link"
                    @click="toggleMore($event, row.id)"
                  >
                    ...
                  </button>
                </div>
              </div>
              <div
                v-for="col in columns"
                :key="col.code"
                class="st-stack-field"
              >
                <div class="st-stack-field__label">{{ col.label || '列' }}</div>
                <SubTableCell
                  :node="col"
                  :model-value="row.values?.[col.code]"
                  @update:model-value="setCellValue(row, col.code, $event)"
                />
              </div>
            </div>
          </template>
        </draggable>
        <p v-if="!pageDraggable.length" class="st-stack-empty">暂无数据</p>
        <button type="button" class="st-quick-add" title="添加一行" @click="addRow()">
          <SdIcon name="plus" :size="14" />
        </button>
      </div>

      <div v-else class="st-runtime__grid">
        <div class="st-runtime__scroll">
          <table class="st-table" :class="{ 'has-index': showIndexCol }">
            <colgroup>
              <col v-if="showIndexCol" style="width: 56px" />
              <col
                v-for="col in columns"
                :key="col.code"
                :style="{ width: `${colWidth(col)}px` }"
              />
              <col style="width: 148px" />
            </colgroup>
            <thead>
              <tr>
                <th v-if="showIndexCol" class="st-index">
                  <input
                    v-if="showCheck"
                    type="checkbox"
                    :checked="allPageSelected"
                    :indeterminate.prop="somePageSelected"
                    @change="toggleSelectAll(($event.target as HTMLInputElement).checked)"
                  />
                </th>
                <th
                  v-for="col in columns"
                  :key="col.code"
                  class="st-th"
                  :style="colStyle(col)"
                >
                  <span class="st-th__text">{{ col.label || '列' }}</span>
                  <span
                    class="st-th__resize"
                    title="拖拽调整列宽"
                    @pointerdown.stop="startColResize($event, col)"
                  />
                </th>
                <th class="st-ops-h">操作</th>
              </tr>
            </thead>
            <draggable
              v-model="pageDraggable"
              tag="tbody"
              item-key="id"
              handle=".st-drag"
              :animation="160"
            >
              <template #item="{ element: row }">
                <tr class="st-row" :class="{ 'is-selected': selectedIds.includes(row.id) }">
                  <td
                    v-if="showIndexCol"
                    class="st-index"
                    :class="{
                      'is-checked': showCheck && selectedIds.includes(row.id),
                      'can-check': showCheck,
                      'has-seq': showSeq,
                    }"
                  >
                    <div class="st-index__inner">
                      <span v-if="showSeq" class="st-drag" title="拖拽排序">
                        <i class="st-drag__grip" aria-hidden="true">
                          <i /><i /><i /><i /><i /><i />
                        </i>
                      </span>
                      <span v-if="showSeq" class="st-index__num-slot">
                        <span class="st-index__num">{{ displayIndex(row) }}</span>
                      </span>
                      <span v-if="showCheck" class="st-index__check">
                        <input
                          type="checkbox"
                          :checked="selectedIds.includes(row.id)"
                          @change="toggleSelect(row.id, ($event.target as HTMLInputElement).checked)"
                        />
                      </span>
                    </div>
                  </td>
                  <td
                    v-for="col in columns"
                    :key="col.code"
                    class="st-td"
                    :style="colStyle(col)"
                  >
                    <SubTableCell
                      :node="col"
                      :model-value="row.values?.[col.code]"
                      compact
                      @update:model-value="setCellValue(row, col.code, $event)"
                    />
                  </td>
                  <td class="st-ops" :class="{ 'is-more-open': moreOpenId === row.id }">
                    <div class="st-ops__inner">
                      <button type="button" class="st-link" @click="openDrawer(row)">展开</button>
                      <button type="button" class="st-link" @click="copyRow(row)">复制</button>
                      <div class="st-more">
                        <button
                          type="button"
                          class="st-link st-link--more"
                          :aria-expanded="moreOpenId === row.id"
                          aria-haspopup="menu"
                          @click="toggleMore($event, row.id)"
                        >
                          ...
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
            </draggable>
            <tfoot v-if="showSummaryRow && rows.length">
              <tr class="st-summary">
                <td v-if="showIndexCol" class="st-index st-summary__label">合计</td>
                <td
                  v-for="(cell, i) in summaryCells"
                  :key="columns[i]?.code || i"
                  class="st-td st-summary__cell"
                  :style="columns[i] ? colStyle(columns[i]) : undefined"
                >
                  <span v-if="cell.text" :title="cell.kind">{{ cell.text }}</span>
                </td>
                <td class="st-ops" />
              </tr>
            </tfoot>
          </table>
        </div>
        <button type="button" class="st-quick-add" title="添加一行" @click="addRow()">
          <SdIcon name="plus" :size="14" />
        </button>
      </div>

      <div class="st-runtime__footer">
        <span class="st-selected">已选 {{ selectedCount }} 条</span>
        <SdPagination
          v-model:page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          size="small"
        />
      </div>
    </template>

    <SubTableRowDrawer
      v-model:show="drawerShow"
      :title="label || '子表'"
      :columns="columns"
      :row="drawerRow"
      :can-prev="canPrev"
      :can-next="canNext"
      @prev="drawerPrev"
      @next="drawerNext"
    />

    <!-- Teleport：避免被表格 overflow / sticky 裁切 -->
    <Teleport to="body">
      <div
        v-if="moreOpenId && moreOpenRow"
        class="st-more__menu"
        role="menu"
        :style="moreMenuStyle"
      >
        <button
          v-for="opt in moreOptions"
          :key="opt.key"
          type="button"
          role="menuitem"
          :class="{ 'is-danger': opt.key === 'delete' }"
          @click="onMoreSelect(opt.key, moreOpenRow)"
        >
          {{ opt.label }}
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>

/* 氚云：整块淡色外框包住标题/工具栏/表/底栏 */
.st-runtime {
  --st-accent: var(--sd-color-primary, #107fff);
  --st-border: var(--sd-color-border, #e6e8eb);
  --st-line: var(--sd-color-divider, #e8e8e8);
  box-sizing: border-box;
  width: 100%;
  padding: 12px 12px 10px;
  border: 1px solid var(--st-border);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
}
.st-runtime.is-fullscreen {
  position: fixed;
  inset: 0;
  z-index: 4000;
  display: flex;
  flex-direction: column;
  padding: 16px;
  border: 0;
  border-radius: 0;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 0 0 100vmax rgba(0, 0, 0, 0.25);
}
.st-runtime.is-fullscreen .st-runtime__grid {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.st-runtime.is-fullscreen .st-runtime__scroll {
  flex: 1;
  min-height: 0;
}
.st-runtime__title {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 10px;
  color: var(--sd-color-fg, #262626);
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
  cursor: pointer;
  user-select: none;
}
.st-runtime__toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin-bottom: 10px;
}
.st-runtime__toolbar-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  flex: 1 1 240px;
  min-width: 0;
}
.st-runtime__actions,
.st-runtime__filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.st-runtime__toolbar-right {
  display: flex;
  align-items: center;
  gap: 2px;
  margin-left: auto;
  flex-shrink: 0;
}
.st-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--sd-color-border, #d9d9d9);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #262626);
  font-size: 13px;
  line-height: 22px;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: color 0.15s, border-color 0.15s, background 0.15s;
}
.st-btn:hover:not(:disabled) {
  border-color: var(--st-accent);
  color: var(--st-accent);
}
.st-btn:disabled {
  color: var(--sd-color-disabled, #bfbfbf);
  border-color: var(--sd-color-divider, #e8e8e8);
  background: var(--sd-color-bg, #fff);
  cursor: not-allowed;
}
.st-btn.primary {
  border-color: var(--st-accent);
  background: var(--st-accent);
  color: var(--sd-color-primary-fg, #fff);
}
.st-btn.primary:hover:not(:disabled) {
  border-color: var(--sd-color-primary-hover, #3d96ff);
  background: var(--sd-color-primary-hover, #3d96ff);
  color: var(--sd-color-primary-fg, #fff);
}
.st-btn.primary:disabled {
  color: var(--sd-color-primary-fg, #fff);
  opacity: 0.45;
  border-color: transparent;
  background: var(--st-accent);
}
.st-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: var(--sd-radius-xs, 6px);
  background: transparent;
  color: var(--sd-color-muted, #8c8c8c);
  cursor: pointer;
  flex-shrink: 0;
}
.st-icon-btn:hover {
  background: var(--sd-color-surface, #f5f5f5);
  color: var(--st-accent);
}
/* 外层定宽：SdSelectControl 根是 Reka SelectRoot，class 落点不可靠 */
.st-filter {
  box-sizing: border-box;
  width: 260px;
  min-width: 220px;
  max-width: min(320px, 100%);
  flex: 0 0 260px;
}
.st-filter-kw {
  box-sizing: border-box;
  width: 200px;
  min-width: 160px;
  max-width: min(280px, 100%);
  flex: 0 0 200px;
}
/* 根节点 + 触发器壳撑满；勿用 [class*=sd-select] 以免拉歪 suffix/chevron */
.st-filter > :deep(*),
.st-filter-kw > :deep(*) {
  display: block;
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.st-filter :deep(.sd-select__control),
.st-filter :deep(.sd-select__trigger),
.st-filter-kw :deep(.sd-input-wrap),
.st-filter-kw :deep(.sd-control) {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.st-filter :deep(.sd-select__suffix) {
  width: 32px;
  flex: none;
}
.st-filter :deep(.sd-select__chevron),
.st-filter :deep(.sd-select__suffix .sd-icon) {
  width: 14px !important;
  height: 14px !important;
  flex: none;
}
.st-file {
  display: none;
}
.st-runtime__stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.st-stack-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.st-stack-card {
  box-sizing: border-box;
  border: 1px solid var(--st-line);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
  padding: 10px 12px 12px;
}
.st-stack-card.is-selected {
  border-color: color-mix(in srgb, var(--st-accent) 45%, var(--st-line));
  background: color-mix(in srgb, var(--st-accent) 4%, #fff);
}
.st-stack-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 8px;
}
.st-stack-card__meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.st-stack-card__seq {
  font-size: 12px;
  color: var(--sd-color-muted, #8f959e);
  min-width: 1.5em;
}
.st-stack-card__ops {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.st-stack-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 8px;
}
.st-stack-field__label {
  font-size: 13px;
  font-weight: 560;
  line-height: 22px;
  color: var(--sd-color-fg, #1f1f1f);
}
.st-stack-empty {
  margin: 0;
  padding: 20px 8px;
  text-align: center;
  color: var(--sd-color-muted, #8f959e);
  font-size: 13px;
  border: 1px dashed var(--st-line);
  border-radius: var(--sd-radius-xs, 6px);
}
.st-runtime__grid {
  border: 1px solid var(--st-line);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-bg, #fff);
  overflow: hidden;
}
.st-runtime__scroll {
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--sd-color-border, #cfcfcf) transparent;
}
.st-runtime__scroll::-webkit-scrollbar {
  height: 8px;
}
.st-runtime__scroll::-webkit-scrollbar-thumb {
  background: var(--sd-color-border, #cfcfcf);
  border-radius: var(--sd-radius-xs, 6px);
}
.st-runtime__scroll::-webkit-scrollbar-track {
  background: var(--sd-color-surface, #f5f5f5);
}
.st-table {
  width: max-content;
  min-width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  table-layout: fixed;
}
.st-table th,
.st-table td {
  box-sizing: border-box;
  height: 48px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--st-line);
  border-right: 1px solid var(--st-line);
  vertical-align: middle;
  background: var(--sd-color-bg, #fff);
  overflow: hidden;
}
.st-table th:last-child,
.st-table td:last-child {
  border-right: 0;
}
.st-table th {
  height: 40px;
  padding: 0 8px;
  background: var(--sd-color-surface, #f5f5f5);
  color: var(--sd-color-fg, #262626);
  font-size: 13px;
  font-weight: 500;
  text-align: center;
  position: relative;
}
.st-table tbody tr:hover > td {
  background: var(--sd-color-hover, #fafafa);
}
.st-th__text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.st-th__resize {
  position: absolute;
  top: 0;
  right: -3px;
  width: 6px;
  height: 100%;
  cursor: col-resize;
  z-index: 1;
}
/* 氚云：拖拽柄 + 序号/勾选 合并列 */
.st-index {
  width: 56px;
  min-width: 56px;
  padding: 0 !important;
  text-align: left !important;
  white-space: nowrap;
  vertical-align: middle;
}
.st-table th.st-index {
  text-align: center !important;
}
.st-index__inner {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 6px;
  height: 100%;
  min-height: 48px;
  padding: 0 8px 0 10px;
}
.st-drag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 10px;
  color: var(--sd-color-muted, #8c8c8c);
  cursor: grab;
  flex-shrink: 0;
}
.st-drag:hover {
  color: var(--sd-color-secondary, #595959);
}
.st-drag:active {
  cursor: grabbing;
  color: var(--sd-color-fg, #262626);
}
/* 2×3 实心点，对齐氚云 grip */
.st-drag__grip {
  display: grid;
  grid-template-columns: repeat(2, 2.5px);
  grid-template-rows: repeat(3, 2.5px);
  gap: 2.5px 2px;
  width: 7px;
  height: 12.5px;
}
.st-drag__grip > i {
  display: block;
  width: 2.5px;
  height: 2.5px;
  border-radius: 50%;
  background: currentColor;
}
.st-index__num-slot,
.st-index__check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 28px;
  min-height: 22px;
}
/* 有序号时：默认序号，悬停/已选切勾选；仅勾选列则始终显示勾选 */
.st-index.can-check.has-seq .st-index__check {
  display: none;
}
.st-index.can-check.has-seq:hover .st-index__num-slot,
.st-index.can-check.has-seq.is-checked .st-index__num-slot {
  display: none;
}
.st-index.can-check.has-seq:hover .st-index__check,
.st-index.can-check.has-seq.is-checked .st-index__check {
  display: inline-flex;
}
.st-index__num {
  display: inline-block;
  min-width: 16px;
  color: var(--sd-color-secondary, #434343);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  line-height: 22px;
  text-align: center;
}
.st-table th.st-index,
.st-table td.st-index {
  position: sticky;
  left: 0;
  z-index: 2;
}
.st-table th.st-index {
  z-index: 3;
  background: var(--sd-color-surface, #f5f5f5);
}
.st-table td.st-index {
  background: var(--sd-color-bg, #fff);
}
/* 行首主题色竖线 + 横向滚动投影 */
.st-table.has-index tbody td.st-index {
  box-shadow:
    inset 3px 0 0 var(--st-accent),
    4px 0 8px -6px rgba(0, 0, 0, 0.12);
}
.st-table.has-index thead th.st-index {
  box-shadow: 4px 0 8px -6px rgba(0, 0, 0, 0.08);
}
.st-table:not(.has-index) tbody td:first-child {
  box-shadow: inset 3px 0 0 var(--st-accent);
}
/* 右固定：操作 — 与同行等高；内层 absolute 铺满（避开 td height:48 百分比失效） */
.st-table th.st-ops-h,
.st-table td.st-ops {
  position: sticky;
  right: 0;
  z-index: 2;
  width: 148px;
  min-width: 148px;
  text-align: center !important;
  white-space: nowrap;
  overflow: visible;
  box-shadow: -6px 0 8px -6px rgba(0, 0, 0, 0.12);
}
.st-table th.st-ops-h {
  z-index: 3;
  padding: 0 8px;
  background: var(--sd-color-surface, #f5f5f5);
}
.st-table td.st-ops {
  padding: 0;
  background: var(--sd-color-bg, #fff);
}
.st-table td.st-ops.is-more-open {
  z-index: 4;
}
.st-table tbody tr:hover > td.st-ops,
.st-table tbody tr:hover > td.st-index,
.st-table tbody tr.is-selected > td.st-index,
.st-table tbody tr.is-selected > td.st-ops {
  background: var(--sd-color-hover, #fafafa);
}
.st-table tfoot .st-summary td {
  background: var(--sd-color-surface, #f7f8fa);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  border-top: 1px solid var(--sd-color-divider, #eff0f1);
}
.st-summary__label {
  color: var(--sd-color-muted, #8f959e);
  font-size: 12px;
  text-align: center;
}
.st-ops__inner {
  position: absolute;
  inset: 0;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 0 10px;
}
.st-link {
  border: 0;
  background: transparent;
  color: var(--st-accent);
  font-size: 13px;
  line-height: 22px;
  cursor: pointer;
  padding: 0;
}
.st-link:hover {
  color: var(--sd-color-primary-hover, #3d96ff);
}
.st-link--more {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  letter-spacing: 1px;
  font-weight: 600;
  line-height: 1;
  border-radius: var(--sd-radius-xs, 6px);
}
.st-link--more:hover,
.st-link--more[aria-expanded='true'] {
  background: var(--sd-color-primary-soft, #f3f7ff);
}
.st-quick-add {
  display: flex;
  align-items: center;
  width: 100%;
  height: 36px;
  padding: 0 14px;
  border: 0;
  border-top: 1px solid var(--st-line);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-disabled, #bfbfbf);
  cursor: pointer;
}
.st-quick-add:hover {
  color: var(--st-accent);
  background: var(--sd-color-hover, #fafafa);
}
.st-runtime__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 2px 0;
}
.st-selected {
  color: var(--sd-color-muted, #8c8c8c);
  font-size: 12px;
  white-space: nowrap;
}


.st-more {
  position: relative;
  display: inline-flex;
  align-items: center;
}
.st-more__menu {
  box-sizing: border-box;
  min-width: 148px;
  padding: 4px;
  border: 1px solid var(--sd-color-border, #dfdfdf);
  border-radius: var(--sd-radius-xs, 6px);
  background: var(--sd-color-chrome, #fff);
  box-shadow: var(--sd-shadow-pop, 0 6px 16px rgba(31, 35, 41, 0.1));
  color: var(--sd-color-fg, #1f1f1f);
}
.st-more__menu button {
  display: block;
  width: 100%;
  height: 32px;
  padding: 0 12px;
  border: 0;
  border-radius: calc(var(--sd-radius-xs, 6px) - 2px);
  background: transparent;
  color: var(--sd-color-fg, #1f1f1f);
  font-size: 13px;
  line-height: 32px;
  text-align: left;
  cursor: pointer;
  white-space: nowrap;
}
.st-more__menu button:hover {
  background: var(--sd-color-hover, #f2f3f5);
  color: var(--sd-color-primary, #107fff);
}
.st-more__menu button.is-danger {
  color: var(--sd-color-danger, #f54a45);
}
.st-more__menu button.is-danger:hover {
  background: var(--sd-color-danger-soft, #fff1f0);
  color: var(--sd-color-danger, #f54a45);
}
</style>
