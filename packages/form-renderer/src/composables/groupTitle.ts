/**
 * 分组标题折叠隐藏（与 form-designer/groupTitle 同算法；renderer 不依赖 designer）
 * Schema 扁平；折叠态仅 UI，不落盘。
 */
import type { FormFieldNode } from '@scorpio/designer-core'

/** 折叠某分组时，隐藏其后直至下一分组标题之前的字段 */
export function fieldCodesHiddenByCollapsedGroups(
  fields: FormFieldNode[] | undefined,
  collapsedIds: Set<string> | Iterable<string>,
): Set<string> {
  const collapsed =
    collapsedIds instanceof Set ? collapsedIds : new Set(collapsedIds || [])
  const hidden = new Set<string>()
  let collapsing = false

  for (const field of fields || []) {
    if (field?.type === 'groupTitle') {
      collapsing = collapsed.has(field.code)
      continue
    }
    if (collapsing && field?.code) hidden.add(field.code)
  }

  return hidden
}
