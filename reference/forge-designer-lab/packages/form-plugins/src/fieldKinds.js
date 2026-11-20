/** 字段 componentKey 分类（画布宿主用） */

const LAYOUT_KEYS = new Set(['groupTitle', 'description', 'columnLayout', 'subTable', 'tabs'])

export function isLayoutField(field) {
  return LAYOUT_KEYS.has(field?.componentKey)
}

export function isGroupTitleField(field) {
  return field?.componentKey === 'groupTitle'
}

export function isColumnLayoutField(field) {
  return field?.componentKey === 'columnLayout'
}

export function isSubTableField(field) {
  return field?.componentKey === 'subTable'
}

export function isTabsField(field) {
  return field?.componentKey === 'tabs'
}

export function groupTitleAlign(field) {
  return field?.props?.alignment || field?.style?.align || 'left'
}

export function fieldBoxStyle(field) {
  const style = field?.style || {}
  return {
    background: style.background || undefined,
    color: style.color || undefined,
    fontSize: style.fontSize ? `${style.fontSize}px` : undefined,
    textAlign: style.align || undefined,
    border: style.border || undefined,
    borderRadius: style.radius != null ? `${style.radius}px` : undefined,
    padding: style.padding != null ? `${style.padding}px` : undefined,
  }
}
