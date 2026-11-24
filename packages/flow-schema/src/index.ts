export {
  FLOW_SCHEMA_VERSION,
  type FlowEdge,
  type FlowNode,
  type FlowPoint,
  type FlowPort,
  type FlowSchema,
} from './types'
export {
  createFlowCode,
  createFlowEdgeId,
  createFlowNodeId,
} from './codes'
export { createEmptyFlowSchema } from './createEmpty'
export {
  validateFlowSchema,
  type FlowSchemaIssue,
  type ValidateFlowSchemaResult,
} from './validate'

export const FLOW_SCHEMA_PACKAGE = '@scorpio/flow-schema' as const
