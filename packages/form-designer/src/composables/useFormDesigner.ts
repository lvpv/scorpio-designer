/**
 * 设计器状态机：schema / 选中 / 历史 / 插件注册 / 增删字段。
 */
import { computed, reactive, ref, shallowRef, type Ref } from 'vue'
import {
  SCHEMA_VERSION,
  createFormCode,
  createRegistry,
  nextFieldCode,
  type FieldPlugin,
  type FormConfig,
  type FormFieldNode,
  type FormSchema,
  type PluginRegistry,
} from '@scorpio/designer-core'
import { createBuiltinPlugins } from '@scorpio/designer-ui'
import {
  isAllowedInLayout,
  isAllowedInSubTable,
  isAllowedInTabs,
} from '../dnd/sortablePresets'
import { indexAfterGroupEnd } from '../groupTitle'
import { resolveContainerAddTarget } from '../layout/addTarget'
import {
  childrenToSlots,
  defaultRatio,
  normalizeColumnCount,
  slotsToChildren,
} from '../layout/columnLayout'
import {
  createTabKey,
  normalizeTabs,
  redistributeChildren,
} from '../layout/tabsLayout'
import { createHistory } from './history'
import {
  appendNode,
  cloneSubtree,
  findNode,
  findParent,
  flattenFields,
  insertAt,
  isContainerType,
  moveInto,
  moveRelative,
  removeNode,
  updateNode,
} from './tree'

export interface UseFormDesignerOptions {
  /** 初始 schema；缺省则新建空表 */
  schema?: FormSchema
  /** 额外插件（后注册可覆盖 builtins） */
  plugins?: FieldPlugin[]
  /** 货架 type 白名单；缺省展示全部带 shelf 的插件 */
  shelfTypes?: string[]
}

function emptySchema(): FormSchema {
  return {
    schemaVersion: SCHEMA_VERSION,
    code: createFormCode(),
    title: '未命名表单',
    fieldSeq: 0,
    fields: [],
    rules: [],
  }
}

export function useFormDesigner(options: UseFormDesignerOptions = {}) {
  const schema = ref<FormSchema>(
    options.schema
      ? (JSON.parse(JSON.stringify(options.schema)) as FormSchema)
      : emptySchema(),
  ) as Ref<FormSchema>

  const selectedCode = ref<string | null>(null)
  /** 预览态交互值（不落 schema；清除/输入写这里） */
  const previewValues = reactive<Record<string, unknown>>({})
  const history = createHistory()
  const registry: PluginRegistry = createRegistry([
    ...createBuiltinPlugins(),
    ...(options.plugins ?? []),
  ])

  const selectedNode = computed(() =>
    selectedCode.value ? findNode(schema.value.fields, selectedCode.value) : null,
  )

  const shelfPlugins = computed(() => {
    const list = registry.list().filter((p) => p.shelf)
    if (!options.shelfTypes?.length) {
      return [...list].sort(
        (a, b) => (a.shelf?.order ?? 0) - (b.shelf?.order ?? 0),
      )
    }
    const allow = new Set(options.shelfTypes)
    return list
      .filter((p) => allow.has(p.type))
      .sort((a, b) => (a.shelf?.order ?? 0) - (b.shelf?.order ?? 0))
  })

  function commit(next: FormSchema) {
    history.push(schema.value)
    schema.value = next
  }

  /** DnD 开始前快照；后续 Sortable 就地改树，不再二次 push */
  function commitBefore() {
    history.push(schema.value)
  }

  /**
   * 货架 clone：生成节点并推进 fieldSeq（不写历史；由 commitBefore 覆盖）。
   * fieldSeq 就地改，避免拖入过程中整 schema 换新对象。
   */
  /** 画布已出现的 type（含嵌套） */
  const usedFieldTypes = computed(() => {
    const s = new Set<string>()
    for (const n of flattenFields(schema.value.fields)) s.add(n.type)
    return s
  })

  /** 单例系统控件等：表单内已有则不可再加 */
  function canAddFieldType(type: string): boolean {
    const plugin = registry.get(type)
    if (!plugin) return false
    if (plugin.singleton && usedFieldTypes.value.has(type)) return false
    return true
  }

  function createFieldNode(type: string): FormFieldNode {
    const plugin = registry.get(type)
    if (!plugin) throw new Error(`[form-designer] unknown type: ${type}`)
    /* 单例拦截放在 addField / 货架禁用 / 拖入松手校验，此处始终可 clone 以免 Sortable 崩 */
    const draft = plugin.createDefault()
    /* 子表对象码：D 族随机码，不占用 F 序号池（B4） */
    if (type === 'subTable') {
      const node: FormFieldNode = {
        ...draft,
        code: createFormCode(),
        children: draft.children ?? [],
      }
      return node
    }
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const node: FormFieldNode = { ...draft, code }
    if (isContainerType(type) && !node.children) node.children = []
    schema.value.fieldSeq = nextSeq
    return node
  }

  /** 货架 spill：丢弃已 clone 入列的节点（不另写历史） */
  function discardField(code: string) {
    if (!code) return
    schema.value.fields = removeNode(schema.value.fields, code)
    if (selectedCode.value === code) selectedCode.value = null
  }

  /** 就地从根数组摘除 codes（不换 fields 数组引用） */
  function spliceRootCodes(codes: Set<string>) {
    if (!codes.size) return
    const fields = schema.value.fields
    for (let i = fields.length - 1; i >= 0; i--) {
      if (codes.has(fields[i]!.code)) fields.splice(i, 1)
    }
  }

  /** 从根级其它容器 children 里剔除（拖入时，就地改 children） */
  function stripCodesFromOtherContainers(
    keepCode: string,
    codes: Set<string>,
  ) {
    if (!codes.size) return
    for (const f of schema.value.fields) {
      if (f.code === keepCode) continue
      if (!isContainerType(f.type) || !f.children?.length) continue
      if (!f.children.some((c) => codes.has(c.code))) continue
      f.children = f.children.filter((c) => !codes.has(c.code))
    }
  }

  /** 把已在根上的 code 从各容器 children 剔除（拖出） */
  function stripRootCodesFromContainers() {
    const rootCodes = new Set(schema.value.fields.map((f) => f.code))
    for (const f of schema.value.fields) {
      if (!isContainerType(f.type) || !f.children?.length) continue
      if (!f.children.some((c) => rootCodes.has(c.code))) continue
      f.children = f.children.filter((c) => !rootCodes.has(c.code))
    }
  }

  /**
   * 容器 commit 变空时：若节点已不在整棵树里，挂回根，避免拖出竞态丢字段。
   */
  function rescueFieldsToRoot(orphans: FormFieldNode[]) {
    for (const orphan of orphans) {
      if (!orphan?.code) continue
      if (findNode(schema.value.fields, orphan.code)) continue
      schema.value.fields.push(orphan)
    }
  }

  /**
   * Sortable 改完根列表：就地 splice + 剥离容器内重复（对标 lab 对象搬家）。
   */
  function setRootFields(incoming: FormFieldNode[]) {
    const fields = schema.value.fields
    if (incoming !== fields) {
      fields.splice(0, fields.length, ...incoming)
    }
    stripRootCodesFromContainers()
  }

  /** Sortable 改完容器 children（就地） */
  function setContainerChildren(containerCode: string, children: FormFieldNode[]) {
    const parent = findNode(schema.value.fields, containerCode)
    if (!parent) return
    parent.children = children
  }

  /**
   * 多列：对标 lab `parent.children = slotsToChildren(slots)`。
   */
  function commitColumnSlots(parentCode: string, slots: FormFieldNode[][]) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'column') return
    const prev = parent.children || []
    const children = slotsToChildren(slots)
    const nextCodes = new Set(children.map((c) => c.code))
    const orphans = prev.filter((c) => !nextCodes.has(c.code))
    const moved = new Set(children.map((c) => c.code))
    if (moved.size) {
      spliceRootCodes(moved)
      stripCodesFromOtherContainers(parentCode, moved)
    }
    parent.children = children
    rescueFieldsToRoot(orphans)
  }

  /**
   * 页签：对标 lab 就地改 parent.children；拖出变空时救援孤儿到根。
   */
  /**
   * 子表列：对标 lab commitSubTableColumns；就地改 children + 根/其它容器剥离。
   */
  function commitSubTableColumns(parentCode: string, columns: FormFieldNode[]) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'subTable') return
    const prev = parent.children || []
    const next = (columns || []).filter((c) => isAllowedInSubTable(c.type))
    const nextCodes = new Set(next.map((c) => c.code))
    const orphans = prev.filter((c) => !nextCodes.has(c.code))
    const moved = new Set(next.map((c) => c.code))
    if (moved.size) {
      spliceRootCodes(moved)
      stripCodesFromOtherContainers(parentCode, moved)
    }
    parent.children = next
    rescueFieldsToRoot(orphans)
  }

  function addFieldToSubTable(
    parentCode: string,
    type: string,
  ): FormFieldNode | null {
    if (!isAllowedInSubTable(type)) return null
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'subTable') return null
    const plugin = registry.get(type)
    if (!plugin) return null
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = { ...draft, code }
    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: updateNode(schema.value.fields, parentCode, {
        children: [...(parent.children || []), node],
      }),
    })
    selectedCode.value = code
    return node
  }

  function commitTabPaneChildren(
    parentCode: string,
    tabKey: string,
    paneChildren: FormFieldNode[],
  ) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'tabs' || !tabKey) return
    const prevPane = (parent.children || []).filter(
      (child) => child.layout?.tabKey === tabKey,
    )
    const pane = (paneChildren || []).filter(Boolean)
    for (const child of pane) {
      child.layout = { ...(child.layout || {}), span: 24, tabKey }
    }
    const nextCodes = new Set(pane.map((c) => c.code))
    const orphans = prevPane.filter((c) => !nextCodes.has(c.code))
    const moved = new Set(pane.map((c) => c.code))
    if (moved.size) {
      spliceRootCodes(moved)
      stripCodesFromOtherContainers(parentCode, moved)
    }
    const others = (parent.children || []).filter(
      (child) => child.layout?.tabKey !== tabKey && !moved.has(child.code),
    )
    parent.children = [...others, ...pane]
    rescueFieldsToRoot(orphans)
  }

  /** 相邻列交换（含空槽） */
  function swapAdjacentColumns(parentCode: string, leftCol: number) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'column') return
    const slots = childrenToSlots(parent.children, parent.props?.columns)
    const rightCol = leftCol + 1
    if (rightCol >= slots.length) return
    if (!slots[leftCol]?.[0] && !slots[rightCol]?.[0]) return
    const tmp = slots[leftCol]!
    slots[leftCol] = slots[rightCol]!
    slots[rightCol] = tmp
    commit({
      ...schema.value,
      fields: updateNode(schema.value.fields, parentCode, {
        children: slotsToChildren(slots),
      }),
    })
  }

  /** 改列数时重排槽位 + 默认占比（对标验证仓 setColumnCount） */
  function setColumnCount(parentCode: string, columns: number) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'column') return
    const next = normalizeColumnCount(columns)
    commit({
      ...schema.value,
      fields: updateNode(schema.value.fields, parentCode, {
        props: { ...parent.props, columns: next, ratio: defaultRatio(next) },
        children: slotsToChildren(childrenToSlots(parent.children, next)),
      }),
    })
  }

  function setColumnRatio(parentCode: string, ratio: string) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'column') return
    commit({
      ...schema.value,
      fields: updateNode(schema.value.fields, parentCode, {
        props: { ...parent.props, ratio },
      }),
    })
  }

  /** 页签列表变更：重分配 children.tabKey */
  function setTabsList(parentCode: string, tabsInput: unknown) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'tabs') return
    const tabs = normalizeTabs(tabsInput)
    const activeTabKey = tabs.some((t) => t.key === parent.props?.activeTabKey)
      ? String(parent.props?.activeTabKey)
      : tabs[0]?.key || ''
    commit({
      ...schema.value,
      fields: updateNode(schema.value.fields, parentCode, {
        props: { ...parent.props, tabs, activeTabKey },
        children: redistributeChildren(parent.children, tabs),
      }),
    })
  }

  function addTabItem(parentCode: string) {
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'tabs') return
    const tabs = normalizeTabs(parent.props?.tabs)
    setTabsList(parentCode, [
      ...tabs,
      { key: createTabKey(), label: `页签${tabs.length + 1}` },
    ])
  }

  function getSchema(): FormSchema {
    return JSON.parse(JSON.stringify(schema.value)) as FormSchema
  }

  function setSchema(next: FormSchema) {
    history.push(schema.value)
    schema.value = JSON.parse(JSON.stringify(next)) as FormSchema
    selectedCode.value = null
  }

  function registerPlugin(plugin: FieldPlugin) {
    registry.register(plugin)
  }

  function select(code: string | null) {
    selectedCode.value = code
  }

  /** 点击货架 → 分组标题范围末尾（下一分组前） */
  function addFieldToGroupEnd(
    groupCode: string,
    type: string,
  ): FormFieldNode | null {
    const plugin = registry.get(type)
    if (!plugin) return null
    const list = schema.value.fields
    if (!list.some((f) => f.code === groupCode && f.type === 'groupTitle')) {
      return null
    }
    const insertAtIndex = indexAfterGroupEnd(list, groupCode)
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = { ...draft, code }
    if (isContainerType(type) && !node.children) node.children = []
    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: insertAt(list, node, null, insertAtIndex),
    })
    selectedCode.value = code
    return node
  }

  /** 点击货架 → 多列首个空槽 */
  function addFieldToColumn(
    parentCode: string,
    col: number,
    type: string,
  ): FormFieldNode | null {
    if (!isAllowedInLayout(type)) return null
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'column') return null
    const plugin = registry.get(type)
    if (!plugin) return null
    const slots = childrenToSlots(parent.children, parent.props?.columns)
    if (slots[col]?.length) return null
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = {
      ...draft,
      code,
      layout: { span: 24, col },
    }
    if (isContainerType(type) && !node.children) node.children = []
    const nextSlots = slots.map((s, i) => (i === col ? [node] : [...s]))
    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: updateNode(schema.value.fields, parentCode, {
        children: slotsToChildren(nextSlots),
      }),
    })
    selectedCode.value = code
    return node
  }

  /** 点击货架 → 当前页签末尾 */
  function addFieldToTabs(
    parentCode: string,
    tabKey: string,
    type: string,
  ): FormFieldNode | null {
    if (!isAllowedInTabs(type) || !tabKey) return null
    const parent = findNode(schema.value.fields, parentCode)
    if (!parent || parent.type !== 'tabs') return null
    const plugin = registry.get(type)
    if (!plugin) return null
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = {
      ...draft,
      code,
      layout: { span: 24, tabKey },
    }
    if (isContainerType(type) && !node.children) node.children = []
    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: updateNode(schema.value.fields, parentCode, {
        children: [...(parent.children || []), node],
      }),
    })
    selectedCode.value = code
    return node
  }

  /**
   * 货架点击添加（对标验证仓 addField）：
   * 选中布局或其内部字段 → 落入容器；否则挂根。
   */
  function addField(type: string, containerCode?: string | null) {
    const plugin = registry.get(type)
    if (!plugin) throw new Error(`[form-designer] unknown type: ${type}`)
    if (!canAddFieldType(type)) return null

    if (!containerCode) {
      const target = resolveContainerAddTarget(
        schema.value.fields,
        selectedCode.value,
      )
      if (target.type === 'column') {
        const hit = addFieldToColumn(target.parentCode, target.col, type)
        if (hit) return hit
      }
      if (target.type === 'tabs') {
        const hit = addFieldToTabs(target.parentCode, target.tabKey, type)
        if (hit) return hit
      }
      if (target.type === 'groupTitle') {
        const hit = addFieldToGroupEnd(target.groupCode, type)
        if (hit) return hit
      }
      if (target.type === 'subTable') {
        const hit = addFieldToSubTable(target.parentCode, type)
        if (hit) return hit
      }
    } else {
      const container = findNode(schema.value.fields, containerCode)
      if (!container || !isContainerType(container.type)) {
        throw new Error('[form-designer] drop target must be a layout container')
      }
      if (container.type === 'column') {
        const slots = childrenToSlots(container.children, container.props?.columns)
        const col = slots.findIndex((slot) => !slot?.length)
        if (col >= 0) {
          const hit = addFieldToColumn(containerCode, col, type)
          if (hit) return hit
        }
      }
      if (container.type === 'tabs') {
        const tabs = normalizeTabs(container.props?.tabs)
        const tabKey =
          (tabs.some((t) => t.key === container.props?.activeTabKey)
            ? String(container.props?.activeTabKey)
            : tabs[0]?.key) || ''
        const hit = addFieldToTabs(containerCode, tabKey, type)
        if (hit) return hit
      }
      if (container.type === 'subTable') {
        const hit = addFieldToSubTable(containerCode, type)
        if (hit) return hit
      }
    }

    if (type === 'subTable') {
      const node = createFieldNode('subTable')
      commit({
        ...schema.value,
        fields: appendNode(schema.value.fields, node, null),
      })
      selectedCode.value = node.code
      return node
    }

    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = { ...draft, code }
    if (isContainerType(type) && !node.children) node.children = []

    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: appendNode(schema.value.fields, node, null),
    })
    selectedCode.value = code
    return node
  }

  function patchSelected(patch: Partial<FormFieldNode>) {
    if (!selectedCode.value) return
    patchNode(selectedCode.value, patch)
  }

  function patchNode(code: string, patch: Partial<FormFieldNode>) {
    if (!code) return
    commit({
      ...schema.value,
      fields: updateNode(schema.value.fields, code, patch),
    })
  }

  function removeSelected() {
    if (!selectedCode.value) return
    removeField(selectedCode.value)
  }

  /**
   * 将已有字段挪到锚点前/后，或挪进容器。
   */
  function relocateField(
    sourceCode: string,
    target: { anchorCode: string; place: 'before' | 'after' } | { into: string },
  ) {
    const fields =
      'into' in target
        ? moveInto(schema.value.fields, sourceCode, target.into)
        : moveRelative(
            schema.value.fields,
            sourceCode,
            target.anchorCode,
            target.place,
          )
    if (fields === schema.value.fields) return
    commit({ ...schema.value, fields })
    selectedCode.value = sourceCode
  }

  /**
   * 在锚点前/后插入新字段（货架拖到字段缝隙）。
   */
  function addFieldNear(
    type: string,
    anchorCode: string,
    place: 'before' | 'after',
  ) {
    const plugin = registry.get(type)
    if (!plugin) throw new Error(`[form-designer] unknown type: ${type}`)
    const info = findParent(schema.value.fields, anchorCode)
    if (!info) return
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = { ...draft, code }
    if (isContainerType(type) && !node.children) node.children = []

    const parentCode = info.parent?.code ?? null
    const index = place === 'after' ? info.index + 1 : info.index
    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: insertAt(schema.value.fields, node, parentCode, index),
    })
    selectedCode.value = code
    return node
  }

  /** 复制指定字段（含子树），插在其后，选中副本 */
  function duplicateField(code: string) {
    const source = findNode(schema.value.fields, code)
    if (!source) return
    const info = findParent(schema.value.fields, code)
    if (!info) return
    const { node, nextSeq } = cloneSubtree(source, schema.value.fieldSeq ?? 0)
    const parentCode = info.parent?.code ?? null
    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: insertAt(schema.value.fields, node, parentCode, info.index + 1),
    })
    selectedCode.value = node.code
  }

  function copySelected() {
    if (!selectedCode.value) return
    duplicateField(selectedCode.value)
  }

  function removeField(code: string) {
    const next: FormSchema = {
      ...schema.value,
      fields: removeNode(schema.value.fields, code),
      rules: (schema.value.rules ?? []).filter((r) => {
        if (r.target === code) return false
        const when = r.when
        if ('field' in when && when.field === code) return false
        return true
      }),
    }
    if (next.dataTitleField === code) next.dataTitleField = ''
    commit(next)
    if (selectedCode.value === code) selectedCode.value = null
  }

  function setDataTitleField(code: string | undefined) {
    const next = code?.trim() || ''
    if ((schema.value.dataTitleField || '') === next) return
    commit({ ...schema.value, dataTitleField: next || undefined })
  }

  function clearForm() {
    commit({
      ...schema.value,
      fields: [],
      rules: [],
      dataTitleField: undefined,
      fieldSeq: schema.value.fieldSeq ?? 0,
    })
    selectedCode.value = null
  }

  function setTitle(title: string) {
    commit({ ...schema.value, title })
  }

  function patchConfig(patch: Partial<FormConfig>) {
    commit({
      ...schema.value,
      config: { ...schema.value.config, ...patch },
    })
  }

  /** 替换表级 rules（保留当前选中） */
  function replaceRules(rules: FormSchema['rules']) {
    commit({ ...schema.value, rules: rules ?? [] })
  }

  function undo() {
    const prev = history.undo(schema.value)
    if (prev) schema.value = prev
  }

  function redo() {
    const next = history.redo(schema.value)
    if (next) schema.value = next
  }

  function setPreviewValue(code: string, value: unknown) {
    if (!code) return
    if (value === undefined) delete previewValues[code]
    else previewValues[code] = value
  }

  function clearPreviewValues() {
    for (const key of Object.keys(previewValues)) delete previewValues[key]
  }

  /** 供外部 shallow 持有 registry，避免丢失 */
  const registryRef = shallowRef(registry)

  return {
    schema,
    selectedCode,
    selectedNode,
    shelfPlugins,
    usedFieldTypes,
    canAddFieldType,
    registry: registryRef,
    previewValues,
    setPreviewValue,
    clearPreviewValues,
    getSchema,
    setSchema,
    registerPlugin,
    select,
    addField,
    addFieldNear,
    relocateField,
    copySelected,
    duplicateField,
    removeField,
    setDataTitleField,
    clearForm,
    setTitle,
    patchConfig,
    patchSelected,
    patchNode,
    removeSelected,
    replaceRules,
    commitBefore,
    createFieldNode,
    discardField,
    setRootFields,
    stripRootCodesFromContainers,
    setContainerChildren,
    commitColumnSlots,
    commitSubTableColumns,
    commitTabPaneChildren,
    rescueFieldsToRoot,
    swapAdjacentColumns,
    setColumnCount,
    setColumnRatio,
    setTabsList,
    addTabItem,
    undo,
    redo,
    canUndo: computed(() => history.canUndo),
    canRedo: computed(() => history.canRedo),
  }
}

export type FormDesignerApi = ReturnType<typeof useFormDesigner>
