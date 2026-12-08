import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  fieldDisabled,
  fieldLocked,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'

const node = (props: Record<string, unknown> = {}): FormFieldNode => ({
  code: 'F0000001',
  type: 'input',
  label: 't',
  props,
})

describe('fieldChrome', () => {
  it('reads tooltip / subtitle / readonly / disabled from props', () => {
    expect(fieldTooltip(node({ tooltip: '提示' }))).toBe('提示')
    expect(fieldSubtitle(node({ subtitle: '副标题' }))).toBe('副标题')
    expect(fieldReadonly(node({ readonly: true }))).toBe(true)
    expect(fieldDisabled(node({ disabled: true }))).toBe(true)
  })

  it('preview and runtime disabled lock the field', () => {
    expect(fieldDisabled(node(), false, true)).toBe(true)
    expect(fieldDisabled(node(), true, false)).toBe(true)
    expect(fieldLocked(node({ readonly: true }))).toBe(true)
  })
})
