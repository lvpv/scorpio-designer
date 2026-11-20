import type { FormFieldNode } from '@scorpio/core'

/**
 * 官方控件统一入参。
 * - modelValue：填报值（设计预览可忽略）
 * - node：字段节点（label / props）
 * - preview：设计态只读展示
 */
export interface SdFieldProps {
  modelValue?: unknown
  node: FormFieldNode
  disabled?: boolean
  preview?: boolean
}

export type SelectOption = { label: string; value: string | number | boolean }
