/**
 * 流程模型类型冻结层（T1）
 * 实现迁入前，所有流程结构变更先改本文件。
 */

export type FlowNodeType =
  | 'start'
  | 'end'
  | 'fillSheet'
  | 'approver'
  | 'join'
  | 'carbonCopy'
  | 'subProcess'
  | string

export type PortDirection = 'top' | 'right' | 'bottom' | 'left'

export interface FlowNode {
  id: string
  nodeType: FlowNodeType
  name: string
  x: number
  y: number
  width?: number
  height?: number
  config: Record<string, unknown>
}

export type EdgeConditionType = 'formula' | 'else' | string

export interface FlowEdge {
  id: string
  source: string
  target: string
  label?: string
  conditionType?: EdgeConditionType
  isDefault?: boolean
  formula?: string
  condition?: string
  startDirection?: PortDirection
  endDirection?: PortDirection
  /** 正交折点（不含端点时可空，由几何层推算） */
  points?: Array<{ x: number, y: number }>
  textX?: number
  textY?: number
  [key: string]: unknown
}

export interface FlowSettings {
  modelKey?: string
  category?: string
  description?: string
  formKey?: string
  allowSubmitterWithdraw?: boolean
  autoApprovalMode?: string
  syncDingTalkTodo?: boolean
  allowReuseSignature?: boolean
  allowUploadSignature?: boolean
  [key: string]: unknown
}

export interface FlowModel {
  processId: string
  name: string
  settings: FlowSettings
  nodes: FlowNode[]
  edges: FlowEdge[]
}

/** 运行态 / 预览半程着色 */
export type NodePlayStatus = 'idle' | 'pending' | 'working' | 'finished' | 'exception'

export interface FlowInstanceSnapshot {
  finishedNodeIds: string[]
  finishedEdgeIds?: string[]
  workingNodeIds?: string[]
  exceptionNodeIds?: string[]
}

export interface ForgeFlowDesignerProps {
  model: FlowModel
  instance?: FlowInstanceSnapshot
  readonly?: boolean
  height?: string | number
}
