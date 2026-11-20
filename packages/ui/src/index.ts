/**
 * @scorpio/ui —— 官方内置呈现层
 */
import './styles/tokens.css'

export { createBuiltinPlugins } from './createBuiltinPlugins'
export type { SdFieldProps, SelectOption } from './types'

export { default as SdInput } from './components/SdInput.vue'
export { default as SdTextarea } from './components/SdTextarea.vue'
export { default as SdNumber } from './components/SdNumber.vue'
export { default as SdSelect } from './components/SdSelect.vue'
export { default as SdDate } from './components/SdDate.vue'
export { default as SdSwitch } from './components/SdSwitch.vue'
export { default as SdColumn } from './components/SdColumn.vue'
export { default as SdTabs } from './components/SdTabs.vue'

export const UI_PACKAGE = '@scorpio/ui' as const
