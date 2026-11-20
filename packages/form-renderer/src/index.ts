/**
 * @scorpio/form-renderer
 *
 * 同契约表单渲染：填报、校验、evaluateRules 显隐/简单 linkage。
 * 与 form-designer 互不 import。
 */
import './styles/renderer.css'

export { useFormRenderer } from './composables/useFormRenderer'
export type {
  FormRendererApi,
  UseFormRendererOptions,
  ValidateResult,
} from './composables/useFormRenderer'

export { default as FormRenderer } from './components/FormRenderer.vue'

export const FORM_RENDERER_PACKAGE = '@scorpio/form-renderer' as const
