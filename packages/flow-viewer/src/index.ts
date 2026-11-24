/**
 * @scorpio/flow-viewer
 */
import './styles/viewer.css'

export { default as FlowViewer } from './components/FlowViewer.vue'
export type { FlowEdgeState, FlowNodeState } from './types'

export const FLOW_VIEWER_PACKAGE = '@scorpio/flow-viewer' as const
