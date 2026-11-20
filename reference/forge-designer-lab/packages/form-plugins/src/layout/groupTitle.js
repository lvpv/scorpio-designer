/**
 * 氚云 FormGroupTitle 归属算法（设计器扁平存储，预览/运行时归组）
 */

export const SYNTHETIC_GROUP_ID = '__ungrouped__'

/**
 * @param {Array<{ id: string, componentKey: string }>} fields
 */
export function nestByGroupTitle(fields) {
  const result = []
  const synthetic = {
    id: SYNTHETIC_GROUP_ID,
    componentKey: 'groupTitle',
    label: '',
    synthetic: true,
    children: [],
  }
  result.push(synthetic)
  let current = synthetic

  for (const field of fields || []) {
    if (field?.componentKey === 'groupTitle') {
      const group = { ...field, children: [] }
      current = group
      result.push(group)
    }
    else {
      current.children.push(field)
    }
  }

  if (synthetic.children.length === 0)
    result.shift()

  return result
}

/**
 * 设计态扁平列表：折叠某分组标题时，隐藏其后直至下一分组标题之前的字段。
 */
export function fieldIdsHiddenByCollapsedGroups(fields, collapsedIds) {
  const collapsed = collapsedIds instanceof Set
    ? collapsedIds
    : new Set(collapsedIds || [])
  const hidden = new Set()
  let collapsing = false

  for (const field of fields || []) {
    if (field?.componentKey === 'groupTitle') {
      collapsing = collapsed.has(field.id)
      continue
    }
    if (collapsing && field?.id)
      hidden.add(field.id)
  }

  return hidden
}
