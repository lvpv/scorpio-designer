/**
 * @forge/flow-plugins — 官方节点 NodeView / Inspector / 画布宿主
 */
export type {
  NodePlugin,
  InspectorBlock,
  PortRules,
} from '@forge/designer-core'

export { default as BuiltinNodeView } from './views/BuiltinNodeView.vue'
export { default as StudioNode } from './canvas/StudioNode.vue'
export { default as FlowCanvas } from './canvas/FlowCanvas.vue'
export { default as NodeCatalog } from './canvas/NodeCatalog.vue'
export { default as FlowEdgeLayers } from './canvas/FlowEdgeLayers.vue'
export { default as PlaybackBar } from './playback/PlaybackBar.vue'
export {
  createBuiltinNodeInspectors,
  builtinFlowForms,
} from './createNodeInspectors.js'
export { createBuiltinNodePlugins } from './createBuiltinNodePlugins.js'
export { createFlowDesigner, useFlowDesigner } from './useFlowDesigner'
export { useFlowPlayback } from './playback/useFlowPlayback.js'
export { ActionType, buildDemoPlayback } from './playback/buildDemoFrames.js'
export { useFlowCatalog } from './useFlowCatalog.js'
export { participantLabel, outgoing, nodeById } from './flowHelpers.js'
export {
  edgeById,
  mergeTarget,
  edgeBetween,
  tailEdge,
  sequenceFrom,
} from './flowGraph.js'
export { ensureLayout, snapNodePixel } from './flowLayout'
export { canNodeBeSource, canNodeBeTarget } from './canvas/nodePortRules'
export { useCanvasViewport } from './canvas/useCanvasViewport'
export { useCanvasInteraction } from './canvas/useCanvasInteraction'
export { buildEdgeViewModel, EdgeRenderCache, buildEdgeCacheKey } from './canvas/useEdgeRender'
export { hitPortAt } from './canvas/hitPortAt'
export { isEdgeHighlighted, edgePlayClass } from './canvas/edgeHighlight'
