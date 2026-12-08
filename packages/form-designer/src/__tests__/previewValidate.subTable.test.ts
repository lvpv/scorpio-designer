import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import { collectPreviewValues } from '../previewValidate'

describe('collectPreviewValues · subTable', () => {
  it('keeps column values inside subTable rows, not top-level', () => {
    const fields: FormFieldNode[] = [
      {
        code: 'Dabc',
        type: 'subTable',
        label: '子表',
        children: [{ code: 'F0000001', type: 'input', label: '列' }],
      },
    ]
    const out = collectPreviewValues(fields, {
      Dabc: [{ F0000001: 'row1' }],
    })
    expect(out).toEqual({
      Dabc: [{ F0000001: 'row1' }],
    })
    expect(out.F0000001).toBeUndefined()
  })

  it('defaults empty subTable to []', () => {
    const fields: FormFieldNode[] = [
      { code: 'D1', type: 'subTable', label: '子表', children: [] },
    ]
    expect(collectPreviewValues(fields, {})).toEqual({ D1: [] })
  })
})
