/** 标签页：props.tabs + children.layout.tabKey（对齐氚云 Tab + TabGroupKey） */

let tabSeq = 1

export function createTabKey() {
  return `tab_${Date.now().toString(36)}_${tabSeq++}`
}

export function normalizeTabs(tabs) {
  const list = Array.isArray(tabs) && tabs.length
    ? tabs
    : [{ label: '页签1' }, { label: '页签2' }]
  return list.map((item, index) => ({
    key: item.key || item.id || `tab_${index + 1}`,
    label: item.label || item.text || `页签${index + 1}`,
  }))
}

export function childrenOfTab(children, tabKey) {
  return (children || []).filter(child => (child.layout?.tabKey || '') === tabKey)
}

export function redistributeChildren(children, tabs) {
  const keys = new Set((tabs || []).map(tab => tab.key))
  const fallback = tabs?.[0]?.key || ''
  return (children || []).map((child) => {
    const next = { ...child, layout: { ...(child.layout || {}), span: 24 } }
    if (!keys.has(next.layout.tabKey))
      next.layout.tabKey = fallback
    return next
  })
}
