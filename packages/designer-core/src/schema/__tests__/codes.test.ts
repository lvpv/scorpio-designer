/** 编码工具单测：表单码 / F 码 / 子表列键 */
import { describe, expect, it } from 'vitest'
import {
  createFormCode,
  isFieldCode,
  nextFieldCode,
  subTableColumnKey,
} from '../codes'

describe('createFormCode', () => {
  it('returns D-prefixed hex string', () => {
    const code = createFormCode(() => 0.5)
    expect(code.startsWith('D')).toBe(true)
    expect(code.length).toBe(17)
  })
})

describe('nextFieldCode', () => {
  it('pads to F + 7 digits and advances seq', () => {
    expect(nextFieldCode(0)).toEqual({ code: 'F0000001', nextSeq: 1 })
    expect(nextFieldCode(32)).toEqual({ code: 'F0000033', nextSeq: 33 })
  })

  it('does not recycle on higher seq', () => {
    const a = nextFieldCode(5)
    const b = nextFieldCode(a.nextSeq)
    expect(a.code).toBe('F0000006')
    expect(b.code).toBe('F0000007')
  })
})

describe('subTableColumnKey', () => {
  it('joins with dot', () => {
    expect(subTableColumnKey('Dabc', 'F0000033')).toBe('Dabc.F0000033')
  })
})

describe('isFieldCode', () => {
  it('validates shape', () => {
    expect(isFieldCode('F0000001')).toBe(true)
    expect(isFieldCode('F1')).toBe(false)
    expect(isFieldCode('input')).toBe(false)
  })
})
