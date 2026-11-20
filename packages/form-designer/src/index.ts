/**
 * @scorpio/form-designer
 *
 * 表单设计器：货架、画布 DnD、History/Selection、小核 PropEditor。
 */
import './styles/designer.css'

export { useFormDesigner } from './composables/useFormDesigner'
export type {
  FormDesignerApi,
  UseFormDesignerOptions,
} from './composables/useFormDesigner'

export { default as FormDesigner } from './components/FormDesigner.vue'

export const FORM_DESIGNER_PACKAGE = '@scorpio/form-designer' as const
