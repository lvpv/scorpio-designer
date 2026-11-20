export type {
  DesignerMode,
  SelectionState,
} from './selection'
export { createSelectionState } from './selection'

export type {
  HistoryStack,
  HistoryStackOptions,
} from './history'
export { createHistoryStack } from './history'

export type {
  FieldPlugin,
  NodePlugin,
  InspectorBlock,
  PlacementRules,
  PortRules,
  Registry,
  FormRuntime,
  FlowRuntime,
} from './registry'
export {
  createRegistry,
  registryKey,
  designerKey,
  flowKey,
  formRuntimeKey,
  flowRuntimeKey,
} from './registry'

/** UI 适配器：属性控件 / 弹层由宿主注入，内核不绑 Naive */
export interface UiAdapter {
  name: string
  /** 后续：Input / Select / Switch 等渲染约定 */
  [key: string]: unknown
}

export interface DesignerEvents {
  change: unknown
  select: { id: string, kind: 'field' | 'node' | 'edge' | 'none' }
  save: unknown
}
