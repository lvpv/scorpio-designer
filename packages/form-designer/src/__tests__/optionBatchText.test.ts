import { describe, expect, it } from 'vitest'
import {
  OPTION_LABEL_VALUE_SEP,
  dedupeOptionRows,
  parseOptionBatch,
  serializeOptionBatch,
  validateOptionBatch,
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

  it('diff mode: accepts tab / multi-space; no sep does not clone label', () => {
    expect(parseOptionBatch('甲\t1', false)).toEqual([
      { label: '甲', value: '1', color: undefined },
    ])
    expect(parseOptionBatch('选项5  5\n选项6  6', false)).toEqual([
      { label: '选项5', value: '5', color: undefined },
      { label: '选项6', value: '6', color: undefined },
    ])
    expect(parseOptionBatch('乙', false)).toEqual([
      { label: '乙', value: '', color: undefined },
    ])
    expect(
      serializeOptionBatch(parseOptionBatch('选项5  5\n选项6  6', false), false),
    ).toBe(`选项5${OPTION_LABEL_VALUE_SEP}5\n选项6${OPTION_LABEL_VALUE_SEP}6`)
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

  it('validates split batch format on confirm', () => {
    expect(validateOptionBatch('选项1\n选项2', true)).toEqual([])
    expect(validateOptionBatch(`显示${OPTION_LABEL_VALUE_SEP}1`, false)).toEqual(
      [],
    )
    expect(validateOptionBatch('甲\t1', false)).toEqual([])
    expect(validateOptionBatch('选项5  5', false)).toEqual([])
    const missing = validateOptionBatch('选项1\n选项2 → ', false)
    expect(missing.some((x) => x.line === 1)).toBe(true)
    expect(missing.some((x) => /缺少/.test(x.message))).toBe(true)
    expect(missing.some((x) => x.line === 2 && /值不能为空/.test(x.message))).toBe(
      true,
    )
    expect(
      validateOptionBatch(`${OPTION_LABEL_VALUE_SEP}only`, false)[0]?.message,
    ).toMatch(/标签不能为空/)
    expect(validateOptionBatch('只有标签', false)[0]?.message).toMatch(/缺少分隔符/)
  })
})
