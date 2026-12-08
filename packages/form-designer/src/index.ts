/**
 * @scorpio/form-designer
 *
 * 表单设计器：货架、画布 DnD、History/Selection、小核 PropEditor。
 */
/** 属性面板 / 工具栏复用 --sd-* 与 .sd-control；宿主仍可再引 ui/style.css */
import '@scorpio/designer-ui/style.css'
import './styles/designer.css'
import './styles/canvasField.css'
import './styles/dnd.css'
import './styles/inspector.css'

export { useFormDesigner } from './composables/useFormDesigner'
export type {
  FormDesignerApi,
  UseFormDesignerOptions,
} from './composables/useFormDesigner'

export { default as FormDesigner } from './components/FormDesigner.vue'

export const FORM_DESIGNER_PACKAGE = '@scorpio/form-designer' as const
