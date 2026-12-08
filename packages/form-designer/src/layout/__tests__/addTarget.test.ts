import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import { resolveContainerAddTarget } from '../addTarget'

describe('resolveContainerAddTarget', () => {
  it('falls back to root when nothing selected', () => {
    expect(resolveContainerAddTarget([], null)).toEqual({ type: 'root' })
  })

  it('targets first empty column when column layout selected', () => {
    const fields: FormFieldNode[] = [
      {
        code: 'C1',
        type: 'column',
        props: { columns: 2 },
        children: [{ code: 'F1', type: 'input', layout: { col: 0 } }],
      },
    ]
    expect(resolveContainerAddTarget(fields, 'C1')).toEqual({
      type: 'column',
      parentCode: 'C1',
      col: 1,
    })
  })

  it('targets parent column empty slot when child selected', () => {
    const fields: FormFieldNode[] = [
      {
        code: 'C1',
        type: 'column',
        props: { columns: 2 },
        children: [{ code: 'F1', type: 'input', layout: { col: 0 } }],
      },
    ]
    expect(resolveContainerAddTarget(fields, 'F1')).toEqual({
      type: 'column',
      parentCode: 'C1',
      col: 1,
    })
  })

  it('targets active tab when tabs selected', () => {
    const fields: FormFieldNode[] = [
      {
        code: 'T1',
        type: 'tabs',
        props: {
          tabs: [
            { key: 'tab_1', label: '页签1' },
            { key: 'tab_2', label: '页签2' },
          ],
          activeTabKey: 'tab_2',
        },
        children: [],
      },
    ]
    expect(resolveContainerAddTarget(fields, 'T1')).toEqual({
      type: 'tabs',
      parentCode: 'T1',
      tabKey: 'tab_2',
    })
  })

  it('returns root when all column slots are full', () => {
    const fields: FormFieldNode[] = [
      {
        code: 'C1',
        type: 'column',
        props: { columns: 2 },
        children: [
          { code: 'F1', type: 'input', layout: { col: 0 } },
          { code: 'F2', type: 'number', layout: { col: 1 } },
        ],
      },
    ]
    expect(resolveContainerAddTarget(fields, 'C1')).toEqual({ type: 'root' })
  })

  it('targets group end when groupTitle selected', () => {
    const fields: FormFieldNode[] = [
      { code: 'G1', type: 'groupTitle', label: '一组', props: {} },
      { code: 'F1', type: 'input', props: {} },
    ]
    expect(resolveContainerAddTarget(fields, 'G1')).toEqual({
      type: 'groupTitle',
      groupCode: 'G1',
    })
  })
})
