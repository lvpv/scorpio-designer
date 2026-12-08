import { describe, expect, it } from 'vitest'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  epComponentForType,
  epDatePickerType,
  epOptionsFromNode,
  mapFieldToEpProps,
} from '../index'

function node(
  partial: Partial<FormFieldNode> & { type: string },
): FormFieldNode {
  return {
    code: 'F0000001',
    label: 't',
    props: {},
    ...partial,
  }
}

describe('adapter-element-plus', () => {
  it('maps date picker type from props.picker', () => {
    const n = node({
      type: 'date',
      props: { picker: 'daterange', rangeSeparator: '~' },
    })
    expect(epComponentForType('date')).toBe('ElDatePicker')
    expect(epDatePickerType(n)).toBe('daterange')
    expect(mapFieldToEpProps(n).type).toBe('daterange')
    expect(mapFieldToEpProps(n).rangeSeparator).toBe('~')
  })

  it('maps select multiple', () => {
    const n = node({
      type: 'select',
      props: { multiple: true, filterable: true },
    })
    expect(mapFieldToEpProps(n).multiple).toBe(true)
    expect(mapFieldToEpProps(n).filterable).toBe(true)
  })

  it('maps color / location / choice groups', () => {
    expect(epComponentForType('color')).toBe('ElColorPicker')
    expect(epComponentForType('location')).toBe('ElInput')
    expect(epComponentForType('radio')).toBe('ElRadioGroup')
    expect(epComponentForType('checkbox')).toBe('ElCheckboxGroup')
    expect(mapFieldToEpProps(node({ type: 'location' })).readonly).toBe(true)
    expect(mapFieldToEpProps(node({ type: 'color', props: { showAlpha: true } })).showAlpha).toBe(
      true,
    )
  })

  it('returns null for layout / subTable', () => {
    expect(epComponentForType('groupTitle')).toBeNull()
    expect(epComponentForType('description')).toBeNull()
    expect(epComponentForType('column')).toBeNull()
    expect(epComponentForType('subTable')).toBeNull()
    expect(epComponentForType('tabs')).toBe('ElTabs')
  })

  it('extracts options for radio/select', () => {
    const n = node({
      type: 'radio',
      props: {
        direction: 'vertical',
        options: [
          { label: '甲', value: 'a' },
          { label: '乙', value: 'b' },
        ],
      },
    })
    expect(epOptionsFromNode(n)).toEqual([
      { label: '甲', value: 'a' },
      { label: '乙', value: 'b' },
    ])
    expect(mapFieldToEpProps(n).direction).toBe('vertical')
  })
})
