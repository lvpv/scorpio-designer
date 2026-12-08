/**
 * Element Plus 宿主适配层
 * - 把 Scorpio form-schema 字段 props 映射为 EP 组件 props
 * - 宿主可用 EP 渲染同一份 schema，而设计器仍用 @scorpio/designer-ui
 *
 * Vue 包装组件请从子路径导入：
 *   import EpFieldRenderer from '@scorpio/adapter-element-plus/EpFieldRenderer'
 */
export {
  DATE_PICKER_OPTIONS,
  epComponentForType,
  epDatePickerType,
  epOptionsFromNode,
  mapFieldToEpProps,
  type EpComponentName,
  type EpOption,
} from './map'
