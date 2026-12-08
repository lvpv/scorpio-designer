/**
 * @scorpio/flow-designer
 */
import '@scorpio/designer-ui/style.css'
import './styles/designer.css'

export { useFlowDesigner, edgeStartDir, edgeEndDir } from './composables/useFlowDesigner'
export type {
  FlowDesignerApi,
  UseFlowDesignerOptions,
} from './composables/useFlowDesigner'

export { DEFAULT_FLOW_SHELF, NODE_DISPLAY, displayOf } from './catalog'
export type { FlowShelfItem } from './catalog'
export { createFlowHistory } from './history'
export { hitPortAt } from './hitPortAt'
export { canNodeBeSource, canNodeBeTarget } from './nodePortRules'

export { default as FlowDesigner } from './components/FlowDesigner.vue'
export { default as FlowCanvas } from './components/FlowCanvas.vue'
export { default as FlowNodeCard } from './components/FlowNodeCard.vue'

export { useFlowPlayback } from './playback/useFlowPlayback'
export { ActionType, buildDemoPlayback } from './playback/buildDemoFrames'
export { edgePlayClass } from './playback/edgeHighlight'
export { default as PlaybackBar } from './playback/PlaybackBar.vue'

export {
  buildOrgTree,
  collectOrgSubtreeIds,
  avatarLetter,
} from './tritium/orgUtils'
export type { OrgItem, OrgTreeNode } from './tritium/orgUtils'
export { default as OrgTreeView } from './tritium/OrgTreeView.vue'
export type { FlowCatalog, FlowDesignerContext } from './tritium/keys'

export const FLOW_DESIGNER_PACKAGE = '@scorpio/flow-designer' as const
