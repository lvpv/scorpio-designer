/**
 * 设计器状态机：schema / 选中 / 历史 / 插件注册 / 增删字段。
 */
import { computed, ref, shallowRef, type Ref } from 'vue'
import {
  SCHEMA_VERSION,
  createFormCode,
  createRegistry,
  nextFieldCode,
  type FieldPlugin,
  type FormFieldNode,
  type FormSchema,
  type PluginRegistry,
} from '@scorpio/core'
import { createBuiltinPlugins } from '@scorpio/ui'
import { createHistory } from './history'
import {
  appendNode,
  findNode,
  isContainerType,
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

  /**
   * 从货架拖入或点击添加字段。
   * @param type 插件 type
   * @param containerCode 目标容器；空则挂到根
   */
  function addField(type: string, containerCode?: string | null) {
    const plugin = registry.get(type)
    if (!plugin) throw new Error(`[form-designer] unknown type: ${type}`)
    if (containerCode) {
      const container = findNode(schema.value.fields, containerCode)
      if (!container || !isContainerType(container.type)) {
        throw new Error('[form-designer] drop target must be a layout container')
      }
    }
    const { code, nextSeq } = nextFieldCode(schema.value.fieldSeq ?? 0)
    const draft = plugin.createDefault()
    const node: FormFieldNode = { ...draft, code }
    if (isContainerType(type) && !node.children) node.children = []

    commit({
      ...schema.value,
      fieldSeq: nextSeq,
      fields: appendNode(schema.value.fields, node, containerCode),
    })
    selectedCode.value = code
    return node
  }

  function patchSelected(patch: Partial<FormFieldNode>) {
    if (!selectedCode.value) return
    commit({
      ...schema.value,
      fields: updateNode(schema.value.fields, selectedCode.value, patch),
    })
  }

  function removeSelected() {
    if (!selectedCode.value) return
    const code = selectedCode.value
    commit({
      ...schema.value,
      fields: removeNode(schema.value.fields, code),
      // 顺带清掉指向该字段的简单规则
      rules: (schema.value.rules ?? []).filter((r) => {
        if (r.kind === 'visibility') return r.target !== code && r.when.field !== code
        return r.target !== code && r.when.field !== code
      }),
    })
    selectedCode.value = null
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

  /** 供外部 shallow 持有 registry，避免丢失 */
  const registryRef = shallowRef(registry)

  return {
    schema,
    selectedCode,
    selectedNode,
    shelfPlugins,
    registry: registryRef,
    getSchema,
    setSchema,
    registerPlugin,
    select,
    addField,
    patchSelected,
    removeSelected,
    replaceRules,
    undo,
    redo,
    canUndo: computed(() => history.canUndo),
    canRedo: computed(() => history.canRedo),
  }
}

export type FormDesignerApi = ReturnType<typeof useFormDesigner>
