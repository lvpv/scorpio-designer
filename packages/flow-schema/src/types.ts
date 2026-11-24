/**
 * 流程中立图模型（引擎无关）。
 * 节点 `type` 为自由字符串：产品语义（审批/填单…）由宿主 Plugin 解释，不进核心枚举。
 */

export const FLOW_SCHEMA_VERSION = 1 as const

export type FlowPort = 'top' | 'right' | 'bottom' | 'left'

export interface FlowPoint {
  x: number
  y: number
}

export interface FlowNode {
  id: string
  /** 宿主/插件解释的节点类型，库不枚举业务语义 */
  type: string
  name: string
  x: number
  y: number
  width?: number
  height?: number
  props?: Record<string, unknown>
}

export interface FlowEdge {
  id: string
  source: string
  target: string
  /** 与几何包 startDirection 对齐；优先于 sourcePort */
  startDirection?: FlowPort | string
  endDirection?: FlowPort | string
  /** @deprecated 兼容别名，等同 startDirection */
  sourcePort?: FlowPort | string
  /** @deprecated 兼容别名，等同 endDirection */
  targetPort?: FlowPort | string
  label?: string
  /** 中间折点；用户拖过后可配合 fixedPoint */
  points?: FlowPoint[]
  fixedPoint?: boolean
  textX?: number
  textY?: number
  /**
   * 宿主扩展。常用：
   * - conditionType: 'none' | 'formula' | 'else' → 画布虚线
   * - formula / condition: 条件表达式（宿主解释）
   */
  props?: Record<string, unknown>
}

export interface FlowSchema {
  schemaVersion: typeof FLOW_SCHEMA_VERSION
  code: string
  title: string
  /** 流程级设置（钉钉待办/撤回/签名等）；结构由宿主或默认 tritium 模板解释 */
  settings?: Record<string, unknown>
  nodes: FlowNode[]
  edges: FlowEdge[]
}
