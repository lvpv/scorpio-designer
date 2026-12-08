/**
 * 公式相关最小 schema 类型（从 @scorpio/designer-core types 抽取，复刻自洽）
 */

export type SchemaVersion = 1

export interface FormFieldNode {
  code: string
  type: string
  label?: string
  props?: Record<string, unknown>
  children?: FormFieldNode[]
}

export type SimpleExpr =
  | { operator: 'eq' | 'neq'; field: string; value: unknown }
  | { operator: 'empty'; field: string }
  | { operator: 'formula'; expression: string }

export type FormRule =
  | { kind: 'visibility'; target: string; when: SimpleExpr }
  | {
      kind: 'linkage'
      when: SimpleExpr
      action: 'show' | 'hide' | 'set' | 'copy' | 'setFormula'
      target: string
      value?: unknown
    }

export interface FormSchema {
  schemaVersion: SchemaVersion
  code: string
  title?: string
  fieldSeq?: number
  fields: FormFieldNode[]
  rules?: FormRule[]
  config?: Record<string, unknown>
}
