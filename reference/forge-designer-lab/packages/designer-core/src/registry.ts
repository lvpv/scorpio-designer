import type { Component, InjectionKey } from 'vue'

/** provide/inject 键：表单/流程共用同一 Registry 实例亦可，建议各设计器各建一份 */
export const registryKey: InjectionKey<Registry> = Symbol('forge-designer-registry')

/** 表单设计器 API（undo/select/previewValues…） */
export const designerKey: InjectionKey<Record<string, unknown>> = Symbol('forge-form-designer')

/** 流程设计器 API */
export const flowKey: InjectionKey<Record<string, unknown>> = Symbol('forge-flow-designer')

/** 表单运行时宿主能力（数据源、人员/部门选择器、子表列编辑器、画布递归宿主） */
export interface FormRuntime {
  dataSource?: {
    listDictItems?: (dictType: string) => Promise<Array<{ label: string, value: unknown, color?: string }>>
    listUsers?: () => Promise<Array<{ id: string | number, name: string }>>
    listOrgs?: () => Promise<Array<{ id: string | number, name: string }>>
    listRegions?: () => Promise<Array<{ code: string, name: string }>>
  }
  UserPicker?: Component
  DeptPicker?: Component
  /** 子表列清单编辑器（Inspector 用） */
  SubTableColumnsEditor?: Component
  /** 画布字段宿主（布局递归用，打破与 CanvasField 的模块环） */
  CanvasField?: Component
  Icon?: Component
  /** schema 工厂（货架 / 画布 clone） */
  createField?: (type: string) => Record<string, unknown>
  groupedSpecs?: () => Array<{ name: string, items: Array<Record<string, unknown>> }>
  iconForField?: (type: string) => string
}

export const formRuntimeKey: InjectionKey<FormRuntime> = Symbol('forge-form-runtime')

/** 流程画布 / Inspector 宿主 UI */
export interface FlowRuntime {
  Icon?: Component
  iconForNode?: (type: string) => string
  participantLabel?: (nodeType: string) => string
  /** 与表单侧同源的目录数据源 */
  dataSource?: {
    listUsers?: () => Promise<unknown[]>
    listRoles?: () => Promise<unknown[]>
    listOrgs?: () => Promise<unknown[]>
    listFormAssets?: () => Promise<unknown[]>
    listProcessModels?: () => Promise<unknown[]>
  }
  OrgTree?: Component
  ApproverAssigneeForm?: Component
  ApproverPermissionForm?: Component
  ApproverAdvancedForm?: Component
  SubProcessForm?: Component
  /** 回放条（预览态） */
  PlaybackBar?: Component
  /** 节点调色板回退菜单（无 Registry 时） */
  NODE_MENU?: Array<{ type: string, label?: string, publishable?: boolean }>
}

export const flowRuntimeKey: InjectionKey<FlowRuntime> = Symbol('forge-flow-runtime')

/** 属性面板块 */
export interface InspectorBlock {
  id: string
  label: string
  /** 基础 / 高级等子页签 */
  pane?: string
  component: Component
  /** 返回 false 则不显示该块 */
  when?: (ctx: unknown) => boolean
}

/** 放置规则（表单字段） */
export interface PlacementRules {
  allowInSubTable?: boolean
  allowInColumn?: boolean
  allowInTabs?: boolean
}

export interface PortRules {
  canBeSource?: boolean
  canBeTarget?: boolean
  defaultStartDirection?: 'top' | 'right' | 'bottom' | 'left'
  defaultEndDirection?: 'top' | 'right' | 'bottom' | 'left'
}

export interface FieldPlugin {
  type: string
  label: string
  group?: string
  icon?: string
  publishable?: boolean
  createDefault: () => unknown
  Preview: Component
  inspectors?: InspectorBlock[]
  placement?: PlacementRules
}

export interface NodePlugin {
  type: string
  label: string
  icon?: string
  publishable?: boolean
  paletteGroup?: 'node' | 'subProcess' | 'tool'
  createDefault: () => unknown
  NodeView: Component
  inspectors?: InspectorBlock[]
  ports?: PortRules
  /** 画布测宽高；缺省走几何默认 */
  measureSize?: (node: unknown) => { w: number, h: number }
}

export interface Registry {
  registerField(plugin: FieldPlugin): void
  registerNode(plugin: NodePlugin): void
  getField(type: string): FieldPlugin | undefined
  getNode(type: string): NodePlugin | undefined
  listFields(): FieldPlugin[]
  listNodes(): NodePlugin[]
  useFields(plugins: FieldPlugin[]): void
  useNodes(plugins: NodePlugin[]): void
}

export function createRegistry(): Registry {
  const fields = new Map<string, FieldPlugin>()
  const nodes = new Map<string, NodePlugin>()

  return {
    registerField(plugin) {
      fields.set(plugin.type, plugin)
    },
    registerNode(plugin) {
      nodes.set(plugin.type, plugin)
    },
    getField(type) {
      return fields.get(type)
    },
    getNode(type) {
      return nodes.get(type)
    },
    listFields() {
      return [...fields.values()]
    },
    listNodes() {
      return [...nodes.values()]
    },
    useFields(plugins) {
      for (const p of plugins)
        fields.set(p.type, p)
    },
    useNodes(plugins) {
      for (const p of plugins)
        nodes.set(p.type, p)
    },
  }
}
