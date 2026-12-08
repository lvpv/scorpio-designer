/** 标签页：props.tabs + children.layout.tabKey（对标验证仓 tabsLayout.js） */

import type { FormFieldNode } from '@scorpio/designer-core'

export type TabItem = { key: string; label: string }

let tabSeq = 1

export function createTabKey(): string {
  return `tab_${Date.now().toString(36)}_${tabSeq++}`
}

export function normalizeTabs(tabs: unknown): TabItem[] {
  const list =
    Array.isArray(tabs) && tabs.length
      ? tabs
      : [{ label: '页签1' }, { label: '页签2' }]
  return list.map((item: unknown, index: number) => {
    if (typeof item === 'string') {
      return { key: `tab_${index + 1}`, label: item }
    }
    const row = (item || {}) as { key?: string; id?: string; label?: string; text?: string }
    return {
      key: row.key || row.id || `tab_${index + 1}`,
      label: row.label || row.text || `页签${index + 1}`,
    }
  })
}

export function childrenOfTab(
  children: FormFieldNode[] | undefined,
  tabKey: string,
): FormFieldNode[] {
  return (children || []).filter(
    (child) => (child.layout?.tabKey || '') === tabKey,
  )
}

export function redistributeChildren(
  children: FormFieldNode[] | undefined,
  tabs: TabItem[],
): FormFieldNode[] {
  const keys = new Set((tabs || []).map((tab) => tab.key))
  const fallback = tabs?.[0]?.key || ''
  return (children || []).map((child) => {
    const next: FormFieldNode = {
      ...child,
      layout: { ...(child.layout || {}), span: 24 },
    }
    if (!keys.has(next.layout!.tabKey || '')) {
      next.layout!.tabKey = fallback
    }
    return next
  })
}
