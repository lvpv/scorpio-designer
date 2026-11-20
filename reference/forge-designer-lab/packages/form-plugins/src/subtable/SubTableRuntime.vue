<script setup>
/**
 * 子表运行态（预览）— 对齐氚云填写态 FormGridView
 * 空态+ / 工具栏 CRUD / 行拖拽 / 全屏 / 抽屉 / 筛选排序分页 / CSV
 */
import { computed, inject, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import draggable from 'vuedraggable'
import { formRuntimeKey } from '@forge/designer-core'
import SubTableCell from './SubTableCell.vue'
import SubTableRowDrawer from './SubTableRowDrawer.vue'
import { gridColStyle, gridColWidthPx } from './subTableColWidth.js'
import './subTableControl.css'

const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)

const props = defineProps({
  label: { type: String, default: '子表' },
  columns: { type: Array, default: () => [] },
  showCheck: { type: Boolean, default: true },
  showSeq: { type: Boolean, default: true },
})

let rowSeq = 1
function uid() {
  return `r_${Date.now().toString(36)}_${rowSeq++}`
}

function emptyValues() {
  const values = {}
  for (const col of props.columns || [])
    values[col.id] = null
  return values
}

function createRow(values) {
  return { id: uid(), values: { ...emptyValues(), ...(values || {}) } }
}

const collapsed = ref(false)
const rows = ref([])
const selectedIds = ref([])
const widthOverrides = ref({})
const filterFieldId = ref('')
const filterKeyword = ref('')
const sortKey = ref('')
const sortDir = ref('asc')
const page = ref(1)
const pageSize = ref(10)
const fullscreen = ref(false)
const drawerShow = ref(false)
const drawerRowId = ref('')
const importInput = ref(null)
const showIndexCol = computed(() => props.showCheck || props.showSeq)

const moreOptions = [
  { label: '清空行数据', key: 'clear' },
  { label: '在上面添加行', key: 'insertAbove' },
  { label: '在下面添加行', key: 'insertBelow' },
  { label: '删除', key: 'delete' },
]

const filterOptions = computed(() => [
  { label: '选择筛选字段', value: '' },
  ...(props.columns || []).map(col => ({ label: col.label || '未命名', value: col.id })),
])

const filteredRows = computed(() => {
  let list = [...rows.value]
  const fid = filterFieldId.value
  const kw = String(filterKeyword.value || '').trim().toLowerCase()
  if (fid && kw) { // fid 空串表示未选筛选列
    list = list.filter((row) => {
      const raw = row.values?.[fid]
      return String(raw ?? '').toLowerCase().includes(kw)
    })
  }
  // 仅在用户点过排序后生效（sortKey 非空）
  const sk = sortKey.value
  if (sk) {
    list.sort((a, b) => {
      const av = a.values?.[sk]
      const bv = b.values?.[sk]
      const as = av == null ? '' : String(av)
      const bs = bv == null ? '' : String(bv)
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

/** 当前页 draggable 绑定：改顺序写回 rows 全局顺序 */
const pageDraggable = computed({
  get: () => pagedRows.value,
  set: (nextPageRows) => {
    const start = (page.value - 1) * pageSize.value
    const ids = new Set(nextPageRows.map(r => r.id))
    const before = filteredRows.value.slice(0, start)
    const after = filteredRows.value.slice(start + pagedRows.value.length)
    const newFiltered = [...before, ...nextPageRows, ...after]
    // 把 filtered 顺序映射回 rows：未参与过滤的行保持相对位置插在末尾原集合
    const filteredIdSet = new Set(filteredRows.value.map(r => r.id))
    const untouched = rows.value.filter(r => !filteredIdSet.has(r.id))
    const map = new Map(rows.value.map(r => [r.id, r]))
    rows.value = [
      ...newFiltered.map(r => map.get(r.id)).filter(Boolean),
      ...untouched,
    ]
  },
})

const selectedCount = computed(() => selectedIds.value.length)
const allPageSelected = computed(() => {
  const list = pagedRows.value
  return list.length > 0 && list.every(r => selectedIds.value.includes(r.id))
})
const somePageSelected = computed(() => {
  const list = pagedRows.value
  return list.some(r => selectedIds.value.includes(r.id)) && !allPageSelected.value
})

const drawerRow = computed(() => rows.value.find(r => r.id === drawerRowId.value) || null)
const drawerIndex = computed(() => filteredRows.value.findIndex(r => r.id === drawerRowId.value))
const canPrev = computed(() => drawerIndex.value > 0)
const canNext = computed(() => drawerIndex.value >= 0 && drawerIndex.value < filteredRows.value.length - 1)

watch(total, () => {
  if (page.value > pageCount.value)
    page.value = pageCount.value
})

watch(() => props.columns?.map(c => c.id).join(','), () => {
  // 列变更时补齐 values 键
  for (const row of rows.value) {
    const next = { ...emptyValues(), ...row.values }
    row.values = next
  }
})

function colWidth(col) {
  return gridColWidthPx(col, widthOverrides.value)
}

function colStyle(col) {
  return gridColStyle(col, widthOverrides.value)
}

function setCellValue(row, colId, value) {
  row.values = { ...row.values, [colId]: value }
}

function addRow(atIndex) {
  const row = createRow()
  // 勿把 click Event 当成下标
  const idx = typeof atIndex === 'number' ? atIndex : -1
  if (idx >= 0)
    rows.value.splice(idx, 0, row)
  else
    rows.value.push(row)
  nextTick(() => {
    page.value = pageCount.value
  })
  return row
}

function removeRows(ids) {
  const set = new Set(ids)
  rows.value = rows.value.filter(r => !set.has(r.id))
  selectedIds.value = selectedIds.value.filter(id => !set.has(id))
  if (drawerRowId.value && set.has(drawerRowId.value)) {
    drawerShow.value = false
    drawerRowId.value = ''
  }
}

function toggleSelectAll(checked) {
  const pageIds = pagedRows.value.map(r => r.id)
  if (checked) {
    const set = new Set([...selectedIds.value, ...pageIds])
    selectedIds.value = [...set]
  }
  else {
    const drop = new Set(pageIds)
    selectedIds.value = selectedIds.value.filter(id => !drop.has(id))
  }
}

function toggleSelect(id, checked) {
  if (checked) {
    if (!selectedIds.value.includes(id))
      selectedIds.value = [...selectedIds.value, id]
  }
  else {
    selectedIds.value = selectedIds.value.filter(x => x !== id)
  }
}

function batchDelete() {
  if (!selectedIds.value.length)
    return
  removeRows([...selectedIds.value])
}

function copyRow(row) {
  const idx = rows.value.findIndex(r => r.id === row.id)
  const clone = createRow({ ...row.values })
  rows.value.splice(idx + 1, 0, clone)
}

function clearRow(row) {
  row.values = emptyValues()
}

function onMoreSelect(key, row) {
  const idx = rows.value.findIndex(r => r.id === row.id)
  if (key === 'clear')
    clearRow(row)
  else if (key === 'insertAbove')
    addRow(idx)
  else if (key === 'insertBelow')
    addRow(idx + 1)
  else if (key === 'delete')
    removeRows([row.id])
}

function openDrawer(row) {
  drawerRowId.value = row.id
  drawerShow.value = true
}

function drawerPrev() {
  if (!canPrev.value)
    return
  drawerRowId.value = filteredRows.value[drawerIndex.value - 1].id
}

function drawerNext() {
  if (!canNext.value)
    return
  drawerRowId.value = filteredRows.value[drawerIndex.value + 1].id
}

function toggleSort() {
  const sk = filterFieldId.value || props.columns?.[0]?.id || ''
  if (!sk)
    return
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

function startColResize(event, col) {
  event.preventDefault()
  event.stopPropagation()
  const startX = event.clientX
  const startW = colWidth(col)
  const onMove = (ev) => {
    const next = Math.min(640, Math.max(80, Math.round(startW + (ev.clientX - startX))))
    widthOverrides.value = { ...widthOverrides.value, [col.id]: next }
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

function onKeydown(e) {
  if (e.key === 'Escape' && fullscreen.value)
    fullscreen.value = false
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

function exportCsv() {
  const cols = props.columns || []
  const header = cols.map(c => csvEscape(c.label || c.id)).join(',')
  const lines = rows.value.map(row => cols.map(c => csvEscape(row.values?.[c.id])).join(','))
  const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${props.label || '子表'}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function csvEscape(v) {
  const s = v == null ? '' : String(v)
  if (/[",\n]/.test(s))
    return `"${s.replace(/"/g, '""')}"`
  return s
}

function triggerImport() {
  importInput.value?.click()
}

function onImportFile(ev) {
  const file = ev.target.files?.[0]
  ev.target.value = ''
  if (!file)
    return
  const reader = new FileReader()
  reader.onload = () => {
    const text = String(reader.result || '')
    const lines = text.split(/\r?\n/).filter(l => l.trim())
    if (lines.length <= 1)
      return
    const cols = props.columns || []
    for (let i = 1; i < lines.length; i += 1) {
      const cells = parseCsvLine(lines[i])
      const values = emptyValues()
      cols.forEach((col, idx) => {
        values[col.id] = cells[idx] ?? null
      })
      rows.value.push(createRow(values))
    }
  }
  reader.readAsText(file)
}

function parseCsvLine(line) {
  const out = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"'
        i += 1
      }
      else if (ch === '"') {
        inQ = false
      }
      else {
        cur += ch
      }
    }
    else if (ch === '"') {
      inQ = true
    }
    else if (ch === ',') {
      out.push(cur)
      cur = ''
    }
    else {
      cur += ch
    }
  }
  out.push(cur)
  return out
}

const displayIndex = (row) => {
  const idx = filteredRows.value.findIndex(r => r.id === row.id)
  return idx >= 0 ? idx + 1 : ''
}
</script>

<template>
  <div
    class="st-runtime"
    :class="{ 'is-fullscreen': fullscreen, 'is-collapsed': collapsed }"
  >
      <div class="st-runtime__title" @click="collapsed = !collapsed">
        <span>{{ label || '子表' }}</span>
        <component :is="Icon" v-if="Icon" :name="collapsed ? 'chevronDown' : 'chevronUp'" :size="14" />
      </div>

      <template v-if="!collapsed">
        <div class="st-runtime__toolbar">
          <div class="st-runtime__toolbar-left">
            <div class="st-runtime__actions">
              <button type="button" class="st-btn primary" @click="addRow()">
                <component :is="Icon" v-if="Icon" name="plus" :size="14" />
                新增
              </button>
              <button type="button" class="st-btn" @click="triggerImport">
                <component :is="Icon" v-if="Icon" name="upload" :size="14" />
                导入
              </button>
              <button type="button" class="st-btn" :disabled="!rows.length" @click="exportCsv">
                <component :is="Icon" v-if="Icon" name="download" :size="14" />
                导出
              </button>
              <button
                type="button"
                class="st-btn"
                :disabled="!selectedCount"
                @click="batchDelete"
              >
                <component :is="Icon" v-if="Icon" name="trash" :size="14" />
                删除
              </button>
            </div>
            <div class="st-runtime__filters st-ctrl-scope">
              <n-select
                v-model:value="filterFieldId"
                class="st-filter"
                size="small"
                :options="filterOptions"
                :consistent-menu-width="false"
                placeholder="选择筛选字段"
                clearable
              />
              <n-input
                v-if="filterFieldId"
                v-model:value="filterKeyword"
                class="st-filter-kw"
                size="small"
                clearable
                placeholder="输入筛选内容"
              />
            </div>
          </div>
          <div class="st-runtime__toolbar-right">
            <button type="button" class="st-icon-btn" title="排序" @click="toggleSort">
              <component :is="Icon" v-if="Icon" name="sort" :size="15" />
            </button>
            <button
              type="button"
              class="st-icon-btn"
              :title="fullscreen ? '退出全屏' : '放大'"
              @click="toggleFullscreen"
            >
              <component :is="Icon" v-if="Icon" :name="fullscreen ? 'collapse' : 'expand'" :size="15" />
            </button>
            <button type="button" class="st-icon-btn" title="恢复默认宽度" @click="resetWidths">
              <component :is="Icon" v-if="Icon" name="resetWidth" :size="15" />
            </button>
          </div>
          <input
            ref="importInput"
            type="file"
            accept=".csv,text/csv"
            class="st-file"
            @change="onImportFile"
          >
        </div>

        <div class="st-runtime__grid">
          <div class="st-runtime__scroll">
            <table
              class="st-table"
              :class="{ 'has-index': showIndexCol }"
            >
              <colgroup>
                <col v-if="showIndexCol" style="width: 56px" />
                <col
                  v-for="col in columns"
                  :key="col.id"
                  :style="{ width: `${colWidth(col)}px` }"
                />
                <col style="width: 148px" />
              </colgroup>
              <thead>
                <tr>
                  <th v-if="showIndexCol" class="st-index">
                    <n-checkbox
                      v-if="showCheck"
                      :checked="allPageSelected"
                      :indeterminate="somePageSelected"
                      @update:checked="toggleSelectAll"
                    />
                  </th>
                  <th
                    v-for="col in columns"
                    :key="col.id"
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
                  <tr
                    class="st-row"
                    :class="{ 'is-selected': selectedIds.includes(row.id) }"
                  >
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
                        <!-- 氚云六点拖拽柄：实心点，不用描边 icon -->
                        <span v-if="showSeq" class="st-drag" title="拖拽排序">
                          <i class="st-drag__grip" aria-hidden="true">
                            <i /><i /><i /><i /><i /><i />
                          </i>
                        </span>
                        <!-- 序号与勾选同槽：悬停/已选用 CSS 切换 -->
                        <span v-if="showSeq" class="st-index__num-slot">
                          <span class="st-index__num">{{ displayIndex(row) }}</span>
                        </span>
                        <span v-if="showCheck" class="st-index__check">
                          <n-checkbox
                            :checked="selectedIds.includes(row.id)"
                            @update:checked="toggleSelect(row.id, $event)"
                          />
                        </span>
                      </div>
                    </td>
                    <td
                      v-for="col in columns"
                      :key="col.id"
                      class="st-td"
                      :style="colStyle(col)"
                    >
                      <SubTableCell
                        :field="col"
                        :model-value="row.values?.[col.id]"
                        compact
                        @update:model-value="setCellValue(row, col.id, $event)"
                      />
                    </td>
                    <td class="st-ops">
                      <div class="st-ops__inner">
                        <button type="button" class="st-link" @click="openDrawer(row)">展开</button>
                        <button type="button" class="st-link" @click="copyRow(row)">复制</button>
                        <n-dropdown
                          trigger="click"
                          :options="moreOptions"
                          @select="(k) => onMoreSelect(k, row)"
                        >
                          <button type="button" class="st-link st-link--more">...</button>
                        </n-dropdown>
                      </div>
                    </td>
                  </tr>
                </template>
              </draggable>
            </table>
          </div>
          <button type="button" class="st-quick-add" title="添加一行" @click="addRow()">
            <component :is="Icon" v-if="Icon" name="plus" :size="14" />
          </button>
        </div>

        <div class="st-runtime__footer">
          <span class="st-selected">已选 {{ selectedCount }} 条</span>
          <n-pagination
            v-model:page="page"
            v-model:page-size="pageSize"
            :item-count="total"
            :page-sizes="[10, 20, 50]"
            show-size-picker
            size="small"
          >
            <template #prefix>
              共 {{ total }} 条
            </template>
          </n-pagination>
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
  </div>
</template>

<style scoped>
/* 氚云：整块淡色外框包住标题/工具栏/表/底栏 */
.st-runtime {
  --st-accent: #2970ff;
  --st-border: #e6e8eb;
  --st-line: #e8e8e8;
  box-sizing: border-box;
  width: 100%;
  padding: 12px 12px 10px;
  border: 1px solid var(--st-border);
  border-radius: 4px;
  background: #fff;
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
  background: #fff;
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
  color: #262626;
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
  border: 1px solid #d9d9d9;
  border-radius: 2px;
  background: #fff;
  color: #262626;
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
  color: #bfbfbf;
  border-color: #e8e8e8;
  background: #fff;
  cursor: not-allowed;
}
.st-btn.primary {
  border-color: var(--st-accent);
  background: var(--st-accent);
  color: #fff;
}
.st-btn.primary:hover:not(:disabled) {
  border-color: #1a5fff;
  background: #1a5fff;
  color: #fff;
}
.st-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 2px;
  background: transparent;
  color: #8c8c8c;
  cursor: pointer;
  flex-shrink: 0;
}
.st-icon-btn:hover {
  background: #f5f5f5;
  color: var(--st-accent);
}
.st-filter,
.st-filter-kw {
  width: 128px;
  max-width: 100%;
  flex: 0 1 128px;
}
.st-file {
  display: none;
}
.st-runtime__grid {
  border: 1px solid var(--st-line);
  border-radius: 2px;
  background: #fff;
  overflow: hidden;
}
.st-runtime__scroll {
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: thin;
  scrollbar-color: #cfcfcf transparent;
}
.st-runtime__scroll::-webkit-scrollbar {
  height: 8px;
}
.st-runtime__scroll::-webkit-scrollbar-thumb {
  background: #cfcfcf;
  border-radius: 4px;
}
.st-runtime__scroll::-webkit-scrollbar-track {
  background: #f5f5f5;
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
  background: #fff;
  overflow: hidden;
}
.st-table th:last-child,
.st-table td:last-child {
  border-right: 0;
}
.st-table th {
  height: 40px;
  padding: 0 8px;
  background: #f5f5f5;
  color: #262626;
  font-size: 13px;
  font-weight: 500;
  text-align: center;
  position: relative;
}
.st-table tbody tr:hover > td {
  background: #fafafa;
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
.st-table th.st-index :deep(.n-checkbox) {
  display: inline-flex;
  vertical-align: middle;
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
  color: #8c8c8c;
  cursor: grab;
  flex-shrink: 0;
}
.st-drag:hover {
  color: #595959;
}
.st-drag:active {
  cursor: grabbing;
  color: #262626;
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
  color: #434343;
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
  background: #f5f5f5;
}
.st-table td.st-index {
  background: #fff;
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
/* 右固定：操作 */
.st-table th.st-ops-h,
.st-table td.st-ops {
  position: sticky;
  right: 0;
  z-index: 2;
  width: 148px;
  min-width: 148px;
  text-align: center !important;
  white-space: nowrap;
  box-shadow: -6px 0 8px -6px rgba(0, 0, 0, 0.12);
}
.st-table th.st-ops-h {
  z-index: 3;
  background: #f5f5f5;
}
.st-table td.st-ops {
  background: #fff;
}
.st-table tbody tr:hover > td.st-ops,
.st-table tbody tr:hover > td.st-index,
.st-table tbody tr.is-selected > td.st-index {
  background: #fafafa;
}
.st-ops__inner {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.st-link {
  border: 0;
  background: transparent;
  color: var(--st-accent);
  font-size: 13px;
  line-height: 1;
  cursor: pointer;
  padding: 0;
}
.st-link:hover {
  color: #1a5fff;
}
.st-link--more {
  letter-spacing: 1px;
  font-weight: 600;
}
.st-quick-add {
  display: flex;
  align-items: center;
  width: 100%;
  height: 36px;
  padding: 0 14px;
  border: 0;
  border-top: 1px solid var(--st-line);
  background: #fff;
  color: #bfbfbf;
  cursor: pointer;
}
.st-quick-add:hover {
  color: var(--st-accent);
  background: #fafafa;
}
.st-runtime__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 2px 0;
}
.st-selected {
  color: #8c8c8c;
  font-size: 12px;
  white-space: nowrap;
}
.st-runtime__footer :deep(.n-pagination) {
  --n-item-size: 28px;
}
</style>
