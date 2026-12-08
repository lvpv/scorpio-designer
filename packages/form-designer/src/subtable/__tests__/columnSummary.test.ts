import { describe, expect, it } from 'vitest'
import {
  anyColumnHasSummary,
  summarizeColumn,
} from '../columnSummary'
import type { FormFieldNode } from '@scorpio/designer-core'

function col(
  code: string,
  summary: string,
): FormFieldNode {
  return { code, type: 'number', props: { columnSummary: summary } }
}

describe('columnSummary', () => {
  it('sums column values', () => {
    const c = col('F1', 'sum')
    const r = summarizeColumn([{ F1: 1 }, { F1: 2 }, { F1: 3 }], c)
    expect(r.value).toBe(6)
    expect(r.text).toBe('6')
  })

  it('detects any summary', () => {
    expect(anyColumnHasSummary([col('F1', 'none')])).toBe(false)
    expect(anyColumnHasSummary([col('F1', 'avg')])).toBe(true)
  })
})
