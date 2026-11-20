// @ts-nocheck — 状态机面大，类型随拆分逐步补全
import { computed, reactive } from 'vue'
import {
  childrenToSlots,
  defaultRatio,
  normalizeColumnCount,
  slotsToChildren,
} from './layout/columnLayout.js'
import {
  isAllowedInColumn,
  isAllowedInSubTable,
  isAllowedInTabs,
} from './dnd/sortablePresets.js'
import { normalizeTabs } from './layout/tabsLayout.js'

const HISTORY_LIMIT = 60

/** 桌面：氚云画布随内容区撑满（非定宽）；平板/手机仍模拟设备宽 */
export const devices = [
  { id: 'desktop', label: '桌面', width: '100%' },
  { id: 'tablet', label: '平板', width: '720px' },
  { id: 'phone', label: '手机', width: '375px' },
]

function walkFields(list, visit) {
  for (const item of list || []) {
    if (visit(item) === false)
      return false
    if (item.children?.length && walkFields(item.children, visit) === false)
      return false
  }
}

function findFieldById(list, id) {
  let found = null
  walkFields(list, (item) => {
    if (item.id === id) {
      found = item
      return false
    }
  })
  return found
}

function findParentList(list, id) {
  for (let i = 0; i < (list || []).length; i += 1) {
    if (list[i].id === id)
      return { list, index: i, parent: null }
    if (list[i].children?.length) {
      const nested = findParentList(list[i].children, id)
      if (nested)
        return { ...nested, parent: list[i] }
    }
  }
  return null
}

/**
 * @param {{
 *   cloneLeaveSample: () => object,
 *   createField: (type: string) => object,
 *   emptyForm: () => object,
 *   ensureForm: (raw: object) => object,
 *   ensureField: (raw: object) => object,
 *   specOf: (key: string) => object | null,
 * }} schemaApi
 */
export function createFormDesigner(schemaApi) {
  const {
    cloneLeaveSample,
    createField,
    emptyForm,
    ensureForm,
    ensureField,
    specOf,
  } = schemaApi
  const schema = reactive(ensureForm(cloneLeaveSample()))
  const state = reactive({
    mode: 'design',
    device: 'desktop',
    leftOpen: true,
    rightOpen: true,
    showJson: false,
    // 打开设计器默认不选中控件，右侧展示表单属性（与氚云一致）
    selectedId: '',
    dropIndex: -1,
    columnDrop: null, // { parentId, col }
    canUndo: false,
    canRedo: false,
  })
  /** 预览态运行时值（含人员信息填充写入），不落 schema */
  const previewValues = reactive({})
  const past = []
  const future = []

  const selected = computed(() => findFieldById(schema.components, state.selectedId))
  const selectedSpec = computed(() => selected.value ? specOf(selected.value.componentKey) : null)
  const deviceWidth = computed(() => devices.find(item => item.id === state.device)?.width || '100%')
  const jsonText = computed(() => JSON.stringify(schema, null, 2))
  const fieldCount = computed(() => {
    let count = 0
    walkFields(schema.components, () => { count += 1 })
    return count
  })

  /**
   * 返回可直接发给服务端的表单 Schema 纯对象（与保存载荷一致）。
   * 会先 ensureForm 归一化，再深拷贝，避免宿主改到设计器内部 reactive。
   */
  function getSchema() {
    ensureForm(schema)
    return JSON.parse(JSON.stringify(schema))
  }

  function syncHistoryFlags() {
    state.canUndo = past.length > 0
    state.canRedo = future.length > 0
  }

  function snapshot() {
    return JSON.stringify(schema)
  }

  function commitBefore() {
    const current = snapshot()
    if (past.at(-1) === current)
      return
    past.push(current)
    if (past.length > HISTORY_LIMIT)
      past.shift()
    future.length = 0
    syncHistoryFlags()
  }

  function restore(text) {
    const data = JSON.parse(text)
    schema.formKey = data.formKey
    schema.formName = data.formName
    schema.description = data.description
    schema.groupName = data.groupName
    schema.dataTitleField = data.dataTitleField
    schema.treeDisplay = data.treeDisplay
    schema.viewPermissionMode = data.viewPermissionMode
    schema.singleTableMode = data.singleTableMode
    schema.icon = data.icon
    schema.layout = data.layout
    schema.permissions = data.permissions
    schema.components = data.components
    schema.behavior = data.behavior
    schema.buttons = data.buttons
    schema.events = data.events
    schema.style = data.style
    schema.subTables = data.subTables
    ensureForm(schema)
    // 撤销后若原选中控件已不存在，回到无选中 → 表单属性
    if (!findFieldById(schema.components, state.selectedId))
      state.selectedId = ''
  }

  function undo() {
    if (!past.length)
      return
    future.push(snapshot())
    restore(past.pop())
    syncHistoryFlags()
  }

  function redo() {
    if (!future.length)
      return
    past.push(snapshot())
    restore(future.pop())
    syncHistoryFlags()
  }

  function selectField(id) {
    state.selectedId = id
    state.rightOpen = true
  }

  /**
   * 货架点击投放：五个布局容器选中（或其内部）时落入容器，否则落表单根。
   * 子表 → 末列；标签页 → 当前页签末；一行多列 → 首个空列；
   * 分组标题 → 该组末尾（下一分组前）；描述说明 → 紧随其后。
   */
  function resolveContainerAddTarget() {
    const sel = selected.value
    if (!sel)
      return { type: 'root' }

    if (sel.componentKey === 'subTable')
      return { type: 'subTable', parentId: sel.id }
    if (sel.componentKey === 'tabs') {
      const tabs = normalizeTabs(sel.props?.tabs)
      const tabKey = (tabs.some(t => t.key === sel.props?.activeTabKey)
        ? sel.props.activeTabKey
        : tabs[0]?.key) || ''
      return { type: 'tabs', parentId: sel.id, tabKey }
    }
    if (sel.componentKey === 'columnLayout') {
      const slots = childrenToSlots(sel.children, sel.props?.columns)
      const col = slots.findIndex(slot => !slot?.length)
      if (col >= 0)
        return { type: 'columnLayout', parentId: sel.id, col }
      return { type: 'root' }
    }
    if (sel.componentKey === 'groupTitle')
      return { type: 'groupTitle', groupId: sel.id }
    if (sel.componentKey === 'description')
      return { type: 'after', afterId: sel.id }

    const loc = findParentList(schema.components, sel.id)
    if (loc?.parent?.componentKey === 'subTable')
      return { type: 'subTable', parentId: loc.parent.id }
    if (loc?.parent?.componentKey === 'tabs') {
      const tabKey = sel.layout?.tabKey
        || loc.parent.props?.activeTabKey
        || normalizeTabs(loc.parent.props?.tabs)[0]?.key
        || ''
      return { type: 'tabs', parentId: loc.parent.id, tabKey }
    }
    if (loc?.parent?.componentKey === 'columnLayout') {
      const slots = childrenToSlots(loc.parent.children, loc.parent.props?.columns)
      const col = slots.findIndex(slot => !slot?.length)
      if (col >= 0)
        return { type: 'columnLayout', parentId: loc.parent.id, col }
    }
    return { type: 'root' }
  }

  function addFieldToSubTable(parentId, componentKey) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'subTable')
      return false
    if (!isAllowedInSubTable({ componentKey }))
      return false
    commitBefore()
    parent.children ||= []
    const field = createField(componentKey)
    field.layout.span = 24
    parent.children.push(ensureField(field))
    state.selectedId = field.id
    return true
  }

  function addFieldToTabs(parentId, tabKey, componentKey) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'tabs' || !tabKey)
      return false
    if (!isAllowedInTabs({ componentKey }))
      return false
    commitBefore()
    parent.children ||= []
    const field = createField(componentKey)
    field.layout = { ...(field.layout || {}), span: 24, tabKey }
    parent.children.push(ensureField(field))
    state.selectedId = field.id
    return true
  }

  /** 扁平列表：插入到分组标题所属范围末尾（下一分组标题之前） */
  function addFieldToGroupEnd(groupId, componentKey) {
    const list = schema.components
    const gIndex = list.findIndex(item => item.id === groupId)
    if (gIndex < 0 || list[gIndex]?.componentKey !== 'groupTitle')
      return false
    let insertAt = list.length
    for (let i = gIndex + 1; i < list.length; i += 1) {
      if (list[i].componentKey === 'groupTitle') {
        insertAt = i
        break
      }
    }
    commitBefore()
    const field = createField(componentKey)
    field.layout.span = 24
    list.splice(insertAt, 0, field)
    state.selectedId = field.id
    return true
  }

  function addFieldAfter(afterId, componentKey) {
    commitBefore()
    const field = createField(componentKey)
    field.layout.span = 24
    const index = schema.components.findIndex(item => item.id === afterId)
    if (index >= 0)
      schema.components.splice(index + 1, 0, field)
    else
      schema.components.push(field)
    state.selectedId = field.id
    return true
  }

  function addField(componentKey, beforeId = '') {
    if (!beforeId) {
      const target = resolveContainerAddTarget()
      if (target.type === 'subTable' && addFieldToSubTable(target.parentId, componentKey))
        return
      if (target.type === 'tabs' && addFieldToTabs(target.parentId, target.tabKey, componentKey))
        return
      if (target.type === 'columnLayout' && addFieldToColumn(target.parentId, target.col, componentKey))
        return
      if (target.type === 'groupTitle' && addFieldToGroupEnd(target.groupId, componentKey))
        return
      if (target.type === 'after' && addFieldAfter(target.afterId, componentKey))
        return
    }
    commitBefore()
    const field = createField(componentKey)
    field.layout.span = 24
    const index = schema.components.findIndex(item => item.id === beforeId)
    if (index >= 0)
      schema.components.splice(index, 0, field)
    else
      schema.components.push(field)
    state.selectedId = field.id
  }

  function addFieldToColumn(parentId, col, componentKey) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'columnLayout')
      return false
    if (!isAllowedInColumn({ componentKey }))
      return false
    const slots = childrenToSlots(parent.children, parent.props?.columns)
    if (slots[col]?.length)
      return false
    commitBefore()
    parent.children ||= []
    const field = createField(componentKey)
    field.layout.span = 24
    field.layout.col = col
    parent.children.push(ensureField(field))
    state.selectedId = field.id
    state.columnDrop = null
    return true
  }

  function moveFieldToColumn(fieldId, parentId, col) {
    if (!fieldId || fieldId === parentId)
      return
    const loc = findParentList(schema.components, fieldId)
    const parent = findFieldById(schema.components, parentId)
    if (!loc || !parent || parent.componentKey !== 'columnLayout')
      return
    const item = loc.list[loc.index]
    if (!isAllowedInColumn(item))
      return
    if (loc.parent?.id === parentId && item?.layout?.col === col)
      return
    const preview = childrenToSlots(
      (parent.children || []).filter(child => child.id !== fieldId),
      parent.props?.columns,
    )
    if (preview[col]?.length)
      return
    commitBefore()
    const [moved] = loc.list.splice(loc.index, 1)
    moved.layout ||= { span: 24 }
    moved.layout.span = 24
    moved.layout.col = col
    const slots = childrenToSlots(
      (parent.children || []).filter(child => child.id !== moved.id),
      parent.props?.columns,
    )
    slots[col] = [moved]
    parent.children = slotsToChildren(slots)
    state.selectedId = moved.id
    state.columnDrop = null
  }

  /** Sortable 列槽变更后整表写回（每列最多 1 项） */
  function commitColumnSlots(parentId, slots) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'columnLayout')
      return
    // 货架悬停写入时不重复压历史（start 已 commitBefore）
    if (!document.body.dataset.forgeShelfDrag)
      commitBefore()
    parent.children = slotsToChildren(slots)
  }

  /** 子表列变更写回（children = 列定义，可多项） */
  function commitSubTableColumns(parentId, columns) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'subTable')
      return
    if (!document.body.dataset.forgeShelfDrag)
      commitBefore()
    parent.children = (columns || []).filter(Boolean).map(ensureField)
  }

  /** 标签页：把当前页签下的列表合并回 children（按 tabKey） */
  function commitTabPaneChildren(parentId, tabKey, paneChildren) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'tabs' || !tabKey)
      return
    if (!document.body.dataset.forgeShelfDrag)
      commitBefore()
    const others = (parent.children || []).filter(child => child.layout?.tabKey !== tabKey)
    const pane = (paneChildren || []).filter(Boolean).map((child) => {
      const next = ensureField(child)
      next.layout ||= { span: 24 }
      next.layout.tabKey = tabKey
      return next
    })
    parent.children = [...others, ...pane]
  }

  /** 相邻列交换（含空槽：有组件的一侧可挪到空列） */
  function swapAdjacentColumns(parentId, leftCol) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'columnLayout')
      return
    const slots = childrenToSlots(parent.children, parent.props?.columns)
    const rightCol = leftCol + 1
    if (rightCol >= slots.length)
      return
    if (!slots[leftCol]?.[0] && !slots[rightCol]?.[0])
      return
    commitBefore()
    const tmp = slots[leftCol]
    slots[leftCol] = slots[rightCol]
    slots[rightCol] = tmp
    parent.children = slotsToChildren(slots)
  }

  function setColumnCount(parentId, columns) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'columnLayout')
      return
    const next = normalizeColumnCount(columns)
    commitBefore()
    parent.props.columns = next
    parent.props.ratio = defaultRatio(next)
    parent.children = slotsToChildren(childrenToSlots(parent.children, next))
  }

  function setColumnRatio(parentId, ratio) {
    const parent = findFieldById(schema.components, parentId)
    if (!parent || parent.componentKey !== 'columnLayout')
      return
    if (parent.props.ratio === ratio)
      return
    commitBefore()
    parent.props.ratio = ratio
  }

  function duplicateSelected() {
    if (!selected.value)
      return
    const loc = findParentList(schema.components, selected.value.id)
    if (!loc)
      return
    commitBefore()
    const copy = structuredClone(selected.value)
    copy.id = `f_${Date.now().toString(36)}`
    if (copy.children?.length) {
      walkFields(copy.children, (item) => {
        item.id = `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
      })
    }
    loc.list.splice(loc.index + 1, 0, copy)
    state.selectedId = copy.id
  }

  function removeField(id = state.selectedId) {
    const loc = findParentList(schema.components, id)
    if (!loc)
      return
    commitBefore()
    loc.list.splice(loc.index, 1)
    const fallback = loc.parent?.id || loc.list[Math.max(0, loc.index - 1)]?.id || schema.components[0]?.id || ''
    state.selectedId = fallback
  }

  /** 丢弃货架 clone（不写历史：悬停误入后 spill） */
  function discardField(id) {
    if (!id)
      return false
    const loc = findParentList(schema.components, id)
    if (!loc)
      return false
    loc.list.splice(loc.index, 1)
    if (loc.parent?.componentKey === 'columnLayout')
      loc.parent.children = slotsToChildren(childrenToSlots(loc.parent.children, loc.parent.props?.columns))
    if (state.selectedId === id)
      state.selectedId = loc.parent?.id || schema.components[0]?.id || ''
    return true
  }

  function moveField(id, step) {
    const loc = findParentList(schema.components, id)
    if (!loc)
      return
    const next = loc.index + step
    if (next < 0 || next >= loc.list.length)
      return
    commitBefore()
    const [item] = loc.list.splice(loc.index, 1)
    loc.list.splice(next, 0, item)
  }

  function moveFieldBefore(id, beforeId) {
    if (!id || id === beforeId)
      return
    const from = findParentList(schema.components, id)
    const to = findParentList(schema.components, beforeId)
    if (!from || !to || from.list !== to.list)
      return
    commitBefore()
    const [item] = from.list.splice(from.index, 1)
    let insertAt = to.index
    if (from.index < to.index)
      insertAt -= 1
    from.list.splice(insertAt, 0, item)
  }

  function moveFieldToEnd(id) {
    const loc = findParentList(schema.components, id)
    if (!loc || loc.index === loc.list.length - 1)
      return
    commitBefore()
    const [item] = loc.list.splice(loc.index, 1)
    loc.list.push(item)
  }

  function resizeSpan() {
    // 氚云纵列模型：不再支持 per-field span
  }

  function setProp(key, value) {
    if (!selected.value)
      return
    if (selected.value.componentKey === 'columnLayout' && key === 'columns') {
      setColumnCount(selected.value.id, value)
      return
    }
    if (selected.value.componentKey === 'columnLayout' && key === 'ratio') {
      setColumnRatio(selected.value.id, value)
      return
    }
    if (selected.value.props?.[key] === value)
      return
    selected.value.props = { ...selected.value.props, [key]: value }
  }

  function setPreviewValue(fieldId, value) {
    if (!fieldId)
      return
    if (value === undefined)
      delete previewValues[fieldId]
    else
      previewValues[fieldId] = value
  }

  function clearPreviewValues() {
    for (const key of Object.keys(previewValues))
      delete previewValues[key]
  }

  /**
   * 人员信息填充：按 fillMap 把用户属性写入目标控件预览值
   * @param {Record<string, string>} fillMap attrKey → fieldId
   * @param {object|null} user 选中人员；null 表示清空映射目标
   */
  /** 与属性面板 FILL_COMPAT 对齐：跨类型目标直接跳过 */
  const FILL_COMPAT_KEYS = {
    department: ['orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti', 'ownerDept'],
    gender: ['input', 'textarea', 'select', 'radio', 'radioButton', 'dictSelect'],
    email: ['input', 'textarea'],
    mobile: ['input', 'textarea'],
    employeeNo: ['input', 'textarea', 'number'],
    position: ['input', 'textarea', 'select', 'dictSelect'],
    joinDate: ['date', 'datetime', 'month', 'year'],
  }

  function applyUserFill(fillMap, user) {
    if (!fillMap || typeof fillMap !== 'object')
      return
    const attrOf = (attrKey) => {
      if (!user)
        return ''
      if (attrKey === 'department')
        return user.department || user.orgName || user.orgId || ''
      return user[attrKey] ?? ''
    }
    for (const [attrKey, targetId] of Object.entries(fillMap)) {
      if (!targetId)
        continue
      const target = findFieldById(schema.components, targetId)
      if (!target)
        continue
      const allow = FILL_COMPAT_KEYS[attrKey] || ['input']
      if (!allow.includes(target.componentKey))
        continue
      let raw = attrOf(attrKey)
      // 日期控件：预览用时间戳更稳
      if (attrKey === 'joinDate' && raw && ['date', 'datetime', 'month', 'year'].includes(target.componentKey)) {
        const t = Date.parse(String(raw).replace(/-/g, '/'))
        raw = Number.isFinite(t) ? t : raw
      }
      // 数字控件：工号等尽量转 number
      if (target.componentKey === 'number' && raw !== '' && raw != null) {
        const n = Number(raw)
        if (Number.isFinite(n))
          raw = n
      }
      // 部门类控件：写 orgId
      if (attrKey === 'department') {
        const orgId = user?.orgId || ''
        if (target.componentKey === 'deptMulti' || target.componentKey === 'orgMulti')
          setPreviewValue(targetId, orgId ? [orgId] : [])
        else
          setPreviewValue(targetId, orgId || null)
        continue
      }
      setPreviewValue(targetId, user ? raw : (target.componentKey === 'number' ? null : ''))
    }
  }

  function loadSample() {
    commitBefore()
    const sample = cloneLeaveSample()
    schema.formKey = sample.formKey
    schema.formName = sample.formName
    schema.layout = sample.layout
    schema.permissions = sample.permissions
    schema.components = sample.components
    ensureForm(schema)
    state.selectedId = sample.components[0]?.id || ''
    state.mode = 'design'
  }

  function clearForm() {
    commitBefore()
    const blank = emptyForm()
    schema.formKey = blank.formKey
    schema.formName = blank.formName
    schema.layout = blank.layout
    schema.permissions = blank.permissions
    schema.components = []
    ensureForm(schema)
    state.selectedId = ''
  }

  return {
    schema,
    state,
    devices,
    selected,
    selectedSpec,
    deviceWidth,
    jsonText,
    getSchema,
    fieldCount,
    previewValues,
    setPreviewValue,
    clearPreviewValues,
    applyUserFill,
    commitBefore,
    undo,
    redo,
    selectField,
    addField,
    addFieldToSubTable,
    addFieldToTabs,
    addFieldToColumn,
    moveFieldToColumn,
    commitColumnSlots,
    commitSubTableColumns,
    commitTabPaneChildren,
    swapAdjacentColumns,
    setColumnCount,
    setColumnRatio,
    duplicateSelected,
    removeField,
    discardField,
    moveField,
    moveFieldBefore,
    moveFieldToEnd,
    resizeSpan,
    setProp,
    loadSample,
    clearForm,
    findFieldById: id => findFieldById(schema.components, id),
  }
}

/** @deprecated 使用 createFormDesigner */
export const useFormDesigner = createFormDesigner
