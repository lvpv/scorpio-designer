import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'

/** 与 RenderField.layoutChildren 同逻辑，避免挂载整树 */
function layoutChildren(
  node: FormFieldNode,
  slotProps?: { active?: string },
): FormFieldNode[] {
  const kids = node.children || []
  if (node.type !== 'tabs') return kids
  const active = String(slotProps?.active || '')
  if (!active) return kids
  return kids.filter((child) => String(child.layout?.tabKey || '') === active)
}

describe('tabs runtime filter', () => {
  const tabsNode: FormFieldNode = {
    code: 'T1',
    type: 'tabs',
    label: '标签页',
    props: {
      tabs: [
        { key: 'tab_1', label: '基本信息' },
        { key: 'tab_2', label: '其它' },
      ],
      activeTabKey: 'tab_1',
    },
    children: [
      {
        code: 'A',
        type: 'input',
        label: 'A',
        props: {},
        layout: { tabKey: 'tab_1', span: 24 },
      },
      {
        code: 'B',
        type: 'input',
        label: 'B',
        props: {},
        layout: { tabKey: 'tab_2', span: 24 },
      },
    ],
  }

  it('filters children by active tab key', () => {
    expect(layoutChildren(tabsNode, { active: 'tab_1' }).map((c) => c.code)).toEqual([
      'A',
    ])
    expect(layoutChildren(tabsNode, { active: 'tab_2' }).map((c) => c.code)).toEqual([
      'B',
    ])
  })

  it('returns all when active missing', () => {
    expect(layoutChildren(tabsNode, {}).map((c) => c.code)).toEqual(['A', 'B'])
  })
})
