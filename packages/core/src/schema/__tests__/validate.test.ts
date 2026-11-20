/** schema 结构校验单测 */
import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, type FormSchema } from '../types'
import { validateSchema } from '../validate'

const valid: FormSchema = {
  schemaVersion: SCHEMA_VERSION,
  code: 'Dabcdef0123456789',
  fieldSeq: 2,
  fields: [
    { code: 'F0000001', type: 'input', label: 'Name' },
    {
      code: 'F0000002',
      type: 'column',
      children: [{ code: 'F0000003', type: 'number', label: 'Age' }],
    },
  ],
}

describe('validateSchema', () => {
  it('accepts a valid tree', () => {
    expect(validateSchema(valid).ok).toBe(true)
  })

  it('rejects wrong schemaVersion', () => {
    const r = validateSchema({ ...valid, schemaVersion: 2 })
    expect(r.ok).toBe(false)
    expect(r.issues.some((i) => i.path === 'schemaVersion')).toBe(true)
  })

  it('rejects duplicate codes', () => {
    const r = validateSchema({
      ...valid,
      fields: [
        { code: 'F0000001', type: 'input' },
        { code: 'F0000001', type: 'textarea' },
      ],
    })
    expect(r.ok).toBe(false)
    expect(r.issues.some((i) => i.message.includes('duplicate'))).toBe(true)
  })

  it('rejects bad field code shape', () => {
    const r = validateSchema({
      ...valid,
      fields: [{ code: 'name', type: 'input' }],
    })
    expect(r.ok).toBe(false)
  })
})
