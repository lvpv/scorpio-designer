/**
 * playground：注入 flowModel，装配 createFlowDesigner
 */
import { createFlowDesigner } from '@forge/flow-plugins'
import {
  branchFlow,
  createEdge,
  createNode,
  defaultConfig,
  defaultEdgeData,
  defaultSettings,
  isGateway,
} from './flowModel'

export function useFlowDesigner() {
  return createFlowDesigner({
    branchFlow,
    createEdge,
    createNode,
    defaultConfig,
    defaultEdgeData,
    defaultSettings,
    isGateway,
  })
}
