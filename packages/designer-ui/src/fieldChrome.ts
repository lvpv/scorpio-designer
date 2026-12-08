/**
 * 官方控件共用：tooltip / 只读 / 禁用（来自 node.props + 运行态 disabled）
 */
import type { FormFieldNode } from '@scorpio/designer-core'

export function fieldTooltip(node: FormFieldNode): string {
  const t = node.props?.tooltip
  return t == null || t === '' ? '' : String(t)
}

/** 副标题（对齐 lab FieldBasic / CanvasField label-sub） */
export function fieldSubtitle(node: FormFieldNode): string {
  const t = node.props?.subtitle
  return t == null || t === '' ? '' : String(t)
}

export function fieldReadonly(node: FormFieldNode): boolean {
  return Boolean(node.props?.readonly)
}

export function fieldDisabled(
  node: FormFieldNode,
  runtimeDisabled?: boolean,
  preview?: boolean,
): boolean {
  if (preview) return true
  if (runtimeDisabled) return true
  return Boolean(node.props?.disabled)
}

/** 控件不可编辑：禁用或只读（设计预览视为不可编辑） */
export function fieldLocked(
  node: FormFieldNode,
  runtimeDisabled?: boolean,
  preview?: boolean,
): boolean {
  return (
    fieldDisabled(node, runtimeDisabled, preview) || fieldReadonly(node)
  )
}
