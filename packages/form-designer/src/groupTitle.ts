/**
 * 分组标题归属 / 折叠隐藏（对标氚云 + 验证仓 groupTitle.js）
 * Schema 仍扁平；折叠态仅 UI，不落盘。
 */
import type { FormFieldNode } from '@scorpio/designer-core'

/** 设计/预览态：折叠某分组时，隐藏其后直至下一分组标题之前的字段 */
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

/**
 * 在根列表中，某分组标题「范围末尾」的插入下标（下一分组标题之前；无则列表末）
 */
export function indexAfterGroupEnd(
  fields: FormFieldNode[],
  groupCode: string,
): number {
  const gIndex = fields.findIndex(
    (item) => item.code === groupCode && item.type === 'groupTitle',
  )
  if (gIndex < 0) return fields.length
  for (let i = gIndex + 1; i < fields.length; i += 1) {
    if (fields[i]?.type === 'groupTitle') return i
  }
  return fields.length
}

/**
 * 预览态：把扁平列表归组（分组标题携带 children）
 * 开头无分组的字段进 synthetic 组
 */
export const SYNTHETIC_GROUP_CODE = '__ungrouped__'

export type GroupTitleNode = FormFieldNode & {
  children: FormFieldNode[]
  synthetic?: boolean
}

export function nestByGroupTitle(
  fields: FormFieldNode[] | undefined,
): GroupTitleNode[] {
  const result: GroupTitleNode[] = []
  const synthetic: GroupTitleNode = {
    code: SYNTHETIC_GROUP_CODE,
    type: 'groupTitle',
    label: '',
    props: {},
    synthetic: true,
    children: [],
  }
  result.push(synthetic)
  let current = synthetic

  for (const field of fields || []) {
    if (field?.type === 'groupTitle') {
      const group: GroupTitleNode = { ...field, children: [] }
      current = group
      result.push(group)
    } else if (field) {
      current.children.push(field)
    }
  }

  if (synthetic.children.length === 0) result.shift()
  return result
}
