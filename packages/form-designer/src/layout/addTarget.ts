/**
 * 货架点击投放目标（对标验证仓 resolveContainerAddTarget）
 */
import type { FormFieldNode } from '@scorpio/designer-core'
import { findParent } from '../composables/tree'
import { childrenToSlots } from './columnLayout'
import { normalizeTabs } from './tabsLayout'

export type AddTarget =
  | { type: 'root' }
  | { type: 'column'; parentCode: string; col: number }
  | { type: 'tabs'; parentCode: string; tabKey: string }
  /** 选中分组标题：新字段插入该组末尾（下一分组前） */
  | { type: 'groupTitle'; groupCode: string }
  /** 选中子表或其列：新字段追加为子表列 */
  | { type: 'subTable'; parentCode: string }

export function resolveContainerAddTarget(
  fields: FormFieldNode[],
  selectedCode: string | null,
): AddTarget {
  if (!selectedCode) return { type: 'root' }

  const loc = findParent(fields, selectedCode)
  if (!loc) return { type: 'root' }

  const sel = loc.list[loc.index]!

  if (sel.type === 'tabs') {
    const tabs = normalizeTabs(sel.props?.tabs)
    const tabKey =
      (tabs.some((t) => t.key === sel.props?.activeTabKey)
        ? String(sel.props?.activeTabKey)
        : tabs[0]?.key) || ''
    return { type: 'tabs', parentCode: sel.code, tabKey }
  }

  if (sel.type === 'column') {
    const slots = childrenToSlots(sel.children, sel.props?.columns)
    const col = slots.findIndex((slot) => !slot?.length)
    if (col >= 0) return { type: 'column', parentCode: sel.code, col }
    return { type: 'root' }
  }

  if (sel.type === 'groupTitle' && !loc.parent) {
    return { type: 'groupTitle', groupCode: sel.code }
  }

  if (sel.type === 'subTable') {
    return { type: 'subTable', parentCode: sel.code }
  }

  const parent = loc.parent
  if (parent?.type === 'subTable') {
    return { type: 'subTable', parentCode: parent.code }
  }

  if (parent?.type === 'tabs') {
    const tabKey =
      sel.layout?.tabKey ||
      String(parent.props?.activeTabKey || '') ||
      normalizeTabs(parent.props?.tabs)[0]?.key ||
      ''
    return { type: 'tabs', parentCode: parent.code, tabKey }
  }

  if (parent?.type === 'column') {
    const slots = childrenToSlots(parent.children, parent.props?.columns)
    const col = slots.findIndex((slot) => !slot?.length)
    if (col >= 0) return { type: 'column', parentCode: parent.code, col }
  }

  return { type: 'root' }
}
