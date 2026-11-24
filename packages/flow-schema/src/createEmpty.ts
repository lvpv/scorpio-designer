import { createFlowCode, createFlowEdgeId, createFlowNodeId } from './codes'
import { FLOW_SCHEMA_VERSION, type FlowNode, type FlowSchema } from './types'

/** 开始/结束偏窄；经办偏宽（不必三节点等宽） */
const START_END_W = 100
const FILL_W = 160
const NODE_H = 42
/** 默认竖列视觉中心（世界坐标） */
const COL_CX = 420
const START_Y = 120
const FILL_Y = 250
const END_Y = 380

function sized(
  partial: Omit<FlowNode, 'width' | 'height'> & {
    width?: number
    height?: number
  },
): FlowNode {
  return {
    ...partial,
    width: partial.width ?? START_END_W,
    height: partial.height ?? NODE_H,
  }
}

/**
 * 默认空流程：开始 → 经办 → 结束（各一份）。
 * 开始/结束只能有一个，由设计器侧禁止再添加与删除。
 */
export function createEmptyFlowSchema(title = '未命名流程'): FlowSchema {
  const startId = createFlowNodeId()
  const fillId = createFlowNodeId()
  const endId = createFlowNodeId()
  return {
    schemaVersion: FLOW_SCHEMA_VERSION,
    code: createFlowCode(),
    title,
    settings: {},
    nodes: [
      sized({
        id: startId,
        type: 'start',
        name: '开始',
        x: COL_CX - START_END_W / 2,
        y: START_Y,
        width: START_END_W,
      }),
      sized({
        id: fillId,
        type: 'fillSheet',
        name: '经办',
        x: COL_CX - FILL_W / 2,
        y: FILL_Y,
        width: FILL_W,
      }),
      sized({
        id: endId,
        type: 'end',
        name: '结束',
        x: COL_CX - START_END_W / 2,
        y: END_Y,
        width: START_END_W,
      }),
    ],
    edges: [
      {
        id: createFlowEdgeId(),
        source: startId,
        target: fillId,
        startDirection: 'bottom',
        endDirection: 'top',
        sourcePort: 'bottom',
        targetPort: 'top',
      },
      {
        id: createFlowEdgeId(),
        source: fillId,
        target: endId,
        startDirection: 'bottom',
        endDirection: 'top',
        sourcePort: 'bottom',
        targetPort: 'top',
      },
    ],
  }
}
