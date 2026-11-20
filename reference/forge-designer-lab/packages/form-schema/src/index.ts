/**
 * 表单 Schema 类型冻结层（T1）
 * 实现迁入前，所有表单结构变更先改本文件。
 */

export interface FieldLayout {
  span: number
}

export interface FieldBinding {
  fieldCode: string
}

export interface FieldNode {
  id: string
  componentKey: string
  /** 货架原始 type（如 userMulti） */
  shelfType?: string
  label: string
  layout: FieldLayout
  fieldBinding: FieldBinding
  props: Record<string, unknown>
  children?: FieldNode[]
  required?: boolean
  readonly?: boolean
  hidden?: boolean
  queryType?: string
  style?: Record<string, unknown>
}

export interface FormButtons {
  showSubmit?: boolean
  showCancel?: boolean
  submitText?: string
  cancelText?: string
}

export interface FormLayout {
  rowGap?: number
  collapseOverflow?: boolean
  visibleFieldCount?: number
}

export interface FormStyle {
  padding?: number
  background?: string
  radius?: number
  labelColor?: string
}

export interface FormSchema {
  formKey?: string
  formName: string
  description?: string
  components: FieldNode[]
  layout: FormLayout
  style?: FormStyle
  buttons?: FormButtons
  [key: string]: unknown
}

export interface ForgeFormDesignerProps {
  schema: FormSchema
  readonly?: boolean
  height?: string | number
}
