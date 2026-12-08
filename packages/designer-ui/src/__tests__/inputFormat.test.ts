import { describe, expect, it } from 'vitest'
import {
  normalizeInputFormat,
  sanitizeInputByFormat,
  validateInputByFormat,
} from '../inputFormat'

describe('inputFormat validate', () => {
  it('skips empty and text format', () => {
    expect(validateInputByFormat('', 'mobile')).toBeNull()
    expect(validateInputByFormat('anything', 'text')).toBeNull()
  })

  it('validates mobile like 氚云', () => {
    expect(validateInputByFormat('13800138000', 'mobile')).toBeNull()
    expect(validateInputByFormat('11111121213112311233', 'mobile')).toBe(
      '请填写正确的电话号码',
    )
    expect(validateInputByFormat('123', 'mobile')).toBe(
      '请填写正确的电话号码',
    )
  })

  it('validates email / idCard', () => {
    expect(validateInputByFormat('a@b.com', 'email')).toBeNull()
    expect(validateInputByFormat('bad', 'email')).toBe(
      '请填写正确的邮箱地址',
    )
    expect(validateInputByFormat('110101199001011234', 'idCard')).toBeNull()
    expect(validateInputByFormat('123', 'idCard')).toBe(
      '请填写正确的身份证号',
    )
  })

  it('normalizes unknown format to text', () => {
    expect(normalizeInputFormat('foo')).toBe('text')
  })

  it('sanitizes mobile / idCard while typing', () => {
    expect(sanitizeInputByFormat('138-abc00138000xx', 'mobile')).toBe(
      '13800138000',
    )
    expect(sanitizeInputByFormat('11010119900101123X!', 'idCard')).toBe(
      '11010119900101123X',
    )
    expect(sanitizeInputByFormat('a@b.com', 'email')).toBe('a@b.com')
  })
})
