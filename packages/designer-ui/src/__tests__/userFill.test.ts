import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import { buildUserFillPatch } from '../userFill'

const fields: FormFieldNode[] = [
  { code: 'F1', type: 'input', label: '手机', props: {} },
  { code: 'F2', type: 'input', label: '邮箱', props: {} },
  { code: 'F3', type: 'deptSelect', label: '部门', props: {} },
  { code: 'F4', type: 'number', label: '工号数', props: {} },
]

describe('buildUserFillPatch', () => {
  it('maps profile attrs into compatible targets', () => {
    const patch = buildUserFillPatch(
      { mobile: 'F1', email: 'F2', department: 'F3', employeeNo: 'F4' },
      {
        id: 'u1',
        name: '张三',
        kind: 'user',
        deptName: '研发部',
        profile: {
          mobile: '13800138000',
          email: 'a@b.c',
          employeeNo: '88',
        },
      },
      fields,
    )
    expect(patch.F1).toBe('13800138000')
    expect(patch.F2).toBe('a@b.c')
    expect(patch.F3).toEqual({
      id: '研发部',
      name: '研发部',
      kind: 'dept',
    })
    expect(patch.F4).toBe(88)
  })

  it('clears targets when user is null', () => {
    const patch = buildUserFillPatch(
      { mobile: 'F1', employeeNo: 'F4' },
      null,
      fields,
    )
    expect(patch.F1).toBe('')
    expect(patch.F4).toBeNull()
  })

  it('skips incompatible target types', () => {
    const patch = buildUserFillPatch(
      { email: 'F3' },
      {
        id: 'u1',
        name: '张三',
        kind: 'user',
        profile: { email: 'a@b.c' },
      },
      fields,
    )
    expect(patch).toEqual({})
  })
})
