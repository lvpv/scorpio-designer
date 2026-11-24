import type { Component, InjectionKey, Ref, ComputedRef } from 'vue'
import type { FlowEdge, FlowNode, FlowSchema } from '@scorpio/flow-schema'

export type FlowCatalog = {
  users: { id: string; name: string; orgId?: string }[]
  roles: { id: string; name: string; roleKey?: string }[]
  orgs: { id: string; name: string; parentId?: string }[]
  forms: { formKey: string; name: string; fields: { code: string; name: string }[] }[]
}

/** 属性面板 / 画布共享的设计器 API（氚云面板适配入口） */
export type FlowDesignerContext = {
  schema: Ref<FlowSchema>
  selectedNode: ComputedRef<FlowNode | null>
  selectedEdge: ComputedRef<FlowEdge | null>
  selectedIds: Ref<string[]>
  linkTool: Ref<boolean>
  linkWarn: Ref<string>
  commitBefore: () => void
  patchNode: (id: string, patch: Partial<FlowNode>, opts?: { commit?: boolean }) => void
  patchNodeProps: (id: string, propsPatch: Record<string, unknown>, opts?: { commit?: boolean }) => void
  patchEdge: (id: string, patch: Partial<FlowEdge>, opts?: { commit?: boolean }) => void
  patchSettings: (patch: Record<string, unknown>, opts?: { commit?: boolean }) => void
  catalog: FlowCatalog
  /** 组织树组件；默认内置 OrgTreeView，宿主可注入 Naive n-tree 等 */
  OrgTree: Component
}

export const flowDesignerKey: InjectionKey<FlowDesignerContext> = Symbol('scorpio-flow-designer')
