import { describe, expect, it } from 'vitest'
import {
  buildSeqPreview,
  normalizeSeqResetBy,
  normalizeSeqSegments,
  previewSeqNo,
  seqResetOptionsFor,
  systemValueKey,
} from '../seqCatalog'

describe('seqCatalog', () => {
  it('builds multi-segment preview with colors/tags', () => {
    const { text, parts, formatTags } = buildSeqPreview({
      segments: [
        { id: 'a', kind: 'fixed', value: 'CK' },
        { id: 'b', kind: 'date', dateFormat: 'yyyyMMdd' },
        { id: 'c', kind: 'seq', digits: 4, resetBy: 'day' },
      ],
      sampleSeq: 1,
      at: new Date(2026, 10, 25),
    })
    expect(text).toBe('CK202611250001')
    expect(parts).toHaveLength(3)
    expect(parts[0]?.color).toBe('#FF8F1F')
    expect(parts[1]?.color).toBe('#3370FF')
    expect(parts[2]?.color).toBe('#00B42A')
    expect(formatTags).toContain('[FIXED:CK]')
    expect(formatTags).toContain('[DATE:yyyyMMdd]')
    expect(formatTags).toContain('[SEQ:4]')
  })

  it('migrates legacy flat props to segments', () => {
    const segs = normalizeSeqSegments(undefined, {
      prefix: 'PO',
      dateFormat: 'yyyy',
      digits: 8,
      resetBy: 'never',
    })
    expect(segs.map((s) => s.kind)).toEqual(['fixed', 'date', 'seq'])
    expect(previewSeqNo({ segments: segs, at: new Date(2026, 0, 1) })).toBe(
      'PO202600000001',
    )
  })

  it('filters reset options by date format', () => {
    expect(seqResetOptionsFor('none').map((o) => o.value)).toEqual(['never'])
    expect(seqResetOptionsFor('yyyy').map((o) => o.value)).toEqual([
      'never',
      'year',
    ])
    expect(normalizeSeqResetBy('day', 'yyyy')).toBe('never')
  })

  it('maps legacy system keys', () => {
    expect(systemValueKey('createdBy')).toBe('createdBy')
    expect(systemValueKey('system', 'createdAt')).toBe('createdTime')
    expect(systemValueKey('system', 'updatedAt')).toBe('modifiedTime')
  })
})
