/** 流程画布几何基础类型（与 @forge/flow-schema 解耦，避免循环） */

export type PortDirection = 'top' | 'right' | 'bottom' | 'left'

export interface Point {
  x: number
  y: number
}

export interface Size {
  w: number
  h: number
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
  cx: number
  cy: number
}

export interface FlowNodeLike {
  id?: string
  name?: string
  x?: number
  y?: number
  width?: number
  height?: number
  nodeType?: string
}

export interface FlowEdgeLike {
  id?: string
  source?: string
  target?: string
  label?: string
  conditionType?: string
  isDefault?: boolean
  formula?: string
  condition?: string
  startDirection?: PortDirection | string
  endDirection?: PortDirection | string
  points?: Point[]
  /** 用户拖过折点后锁定中间折线，端点仍随端口重锚 */
  fixedPoint?: boolean
  textX?: number
  textY?: number
}

export interface LabelAnchor {
  x: number
  y: number
  segmentIndex: number
  horizontal: boolean
}

export interface SegmentMid {
  index: number
  x: number
  y: number
  horizontal: boolean
  vertical?: boolean
  draggable: boolean
}

export interface DockHit {
  nodeId: string
  direction: PortDirection
  x: number
  y: number
}

export interface AssistGuide {
  axis: 'h' | 'v'
  at: number
}
