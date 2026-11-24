import { describe, expect, it } from 'vitest'
import {
  OPTION_LABEL_VALUE_SEP,
  dedupeOptionRows,
  parseOptionBatch,
  serializeOptionBatch,
} from '../optionBatchText'

describe('optionBatchText', () => {
  it('same mode: one token per line', () => {
    const text = serializeOptionBatch(
      [
        { label: '选项1', value: '选项1' },
        { label: '选项2', value: 'x' },
      ],
      true,
    )
    expect(text).toBe('选项1\n选项2')
    expect(parseOptionBatch(text, true)).toEqual([
      { label: '选项1', value: '选项1', color: undefined },
      { label: '选项2', value: '选项2', color: undefined },
    ])
  })

  it('diff mode: uses arrow separator', () => {
    const text = serializeOptionBatch(
      [
        { label: '显示名', value: 'code_a' },
        { label: '含,逗号', value: 'v2' },
      ],
      false,
    )
    expect(text).toContain(OPTION_LABEL_VALUE_SEP)
    expect(parseOptionBatch(text, false)).toEqual([
      { label: '显示名', value: 'code_a', color: undefined },
      { label: '含,逗号', value: 'v2', color: undefined },
    ])
  })

  it('diff mode: accepts tab and falls back without sep', () => {
    expect(parseOptionBatch('甲\t1\n乙', false)).toEqual([
      { label: '甲', value: '1', color: undefined },
      { label: '乙', value: '乙', color: undefined },
    ])
  })

  it('diff mode: only first arrow splits', () => {
    expect(
      parseOptionBatch(`前缀${OPTION_LABEL_VALUE_SEP}a${OPTION_LABEL_VALUE_SEP}b`, false),
    ).toEqual([
      { label: '前缀', value: `a${OPTION_LABEL_VALUE_SEP}b`, color: undefined },
    ])
  })

  it('dedupes by value keeping first', () => {
    const { rows, removed } = dedupeOptionRows([
      { label: '甲', value: '1' },
      { label: '乙', value: '1' },
      { label: '丙', value: '2' },
    ])
    expect(removed).toBe(1)
    expect(rows).toEqual([
      { label: '甲', value: '1' },
      { label: '丙', value: '2' },
    ])
  })
})
