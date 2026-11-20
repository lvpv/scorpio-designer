/**
 * 可嵌入设计器公开 API（playground / 宿主装配入口）
 */
export { default as ForgeFormDesigner } from './ForgeFormDesigner.vue'
export { default as ForgeFlowDesigner } from './ForgeFlowDesigner.vue'

export {
  createDesignerRegistry,
  createBuiltinFieldPlugins,
  createBuiltinNodePlugins,
} from '@/plugins'

export {
  createRegistry,
  registryKey,
  designerKey,
  flowKey,
  formRuntimeKey,
  flowRuntimeKey,
} from '@forge/designer-core'

export {
  createDefaultFieldInspectors,
  createLayoutFieldInspectors,
  createPreviewMap,
  createBuiltinFieldPlugins as createBuiltinFieldPluginsFactory,
  createFormDesigner,
  devices,
  placementForKey,
  resolveAllowInColumn,
  resolveAllowInSubTable,
  resolveAllowInTabs,
  PluginFieldPreview,
  CanvasField,
  FormCanvas,
  ComponentShelf,
  FieldColumnLayout,
  FieldTabsLayout,
  FieldSubTableLayout,
  FieldGroupTitle,
  SubTableRuntime,
  GridCellPreview,
} from '@forge/form-plugins'

export {
  createBuiltinNodeInspectors,
  createBuiltinNodePlugins as createBuiltinNodePluginsFactory,
  createFlowDesigner,
  BuiltinNodeView,
  StudioNode,
  FlowCanvas,
  NodeCatalog,
  FlowEdgeLayers,
  PlaybackBar,
  buildEdgeViewModel,
  hitPortAt,
  isEdgeHighlighted,
  edgePlayClass,
  canNodeBeSource,
  canNodeBeTarget,
  useCanvasViewport,
  useCanvasInteraction,
  useFlowPlayback,
  ActionType,
  buildDemoPlayback,
  participantLabel,
  nodeById,
  ensureLayout,
} from '@forge/flow-plugins'

export { formRuntimeValue } from '@/runtime/provideFormRuntime'
export { flowRuntimeValue } from '@/runtime/provideFlowRuntime'
