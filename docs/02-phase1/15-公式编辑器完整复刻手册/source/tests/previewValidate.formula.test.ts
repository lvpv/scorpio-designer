import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '../core/index'
import { collectPreviewValues } from '../integration/previewValidate'

describe('collectPreviewValues · formula', () => {
  it('recomputes defaultFormula when dependency changes even if result was written back', () => {
    const fields: FormFieldNode[] = [
      {
        type: 'number',
        code: 'qty',
        label: '数量',
        props: {},
      },
      {
        type: 'number',
        code: 'amt',
        label: '金额',
        props: {
          defaultValueMode: 'formula',
          defaultFormula: '{qty}*2',
        },
      },
    ]

    /* 模拟控件曾把公式结果回写进 previewValues */
    const stuck = collectPreviewValues(fields, { qty: 10, amt: 999 })
    expect(stuck.amt).toBe(20)

    const next = collectPreviewValues(fields, { qty: 15, amt: 999 })
    expect(next.amt).toBe(30)
  })

  it('recomputes formula control expression ignoring previewValues', () => {
    const fields: FormFieldNode[] = [
      {
        type: 'number',
        code: 'price',
        label: '单价',
        props: {},
      },
      {
        type: 'formula',
        code: 'total',
        label: '合计',
        props: { expression: '{price}*3', resultType: 'number' },
      },
    ]

    expect(collectPreviewValues(fields, { price: 4, total: 0 }).total).toBe(12)
    expect(collectPreviewValues(fields, { price: 7, total: 0 }).total).toBe(21)
  })
})
