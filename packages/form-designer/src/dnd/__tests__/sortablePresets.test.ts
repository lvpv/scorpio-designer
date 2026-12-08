import { describe, expect, it } from 'vitest'
import {
  CONTROL_DRAG,
  CONTROL_GHOST,
  GROUP_CANVAS,
  GROUP_DESIGNER,
  GROUP_LAYOUT,
  GROUP_SHELF,
  GROUP_TAB,
  controlSortableBase,
  isAllowedInLayout,
  isAllowedInSubTable,
  isAllowedInTabs,
  panelSortableBase,
} from '../sortablePresets'

describe('sortablePresets', () => {
  it('matches lab-grade animation and ghost classes', () => {
    expect(controlSortableBase.animation).toBe(300)
    expect(controlSortableBase.ghostClass).toBe(CONTROL_GHOST)
    expect(controlSortableBase.dragClass).toBe(CONTROL_DRAG)
    expect(controlSortableBase.forceFallback).toBe(true)
    expect(panelSortableBase.animation).toBe(300)
    expect(panelSortableBase.sort).toBe(false)
  })

  it('shares designer group across canvas/layout/tab; shelf stays separate', () => {
    expect(GROUP_CANVAS).toBe(GROUP_DESIGNER)
    expect(GROUP_LAYOUT).toBe(GROUP_DESIGNER)
    expect(GROUP_TAB).toBe(GROUP_DESIGNER)
    expect(GROUP_SHELF).not.toBe(GROUP_DESIGNER)
  })

  it('column slots match 氚云 FormLayout nonsupport', () => {
    expect(isAllowedInLayout('input')).toBe(true)
    expect(isAllowedInLayout('userSelect')).toBe(true)
    expect(isAllowedInLayout('column')).toBe(false)
    expect(isAllowedInLayout('tabs')).toBe(false)
    expect(isAllowedInLayout('subTable')).toBe(false)
    expect(isAllowedInLayout('groupTitle')).toBe(false)
    expect(isAllowedInLayout('description')).toBe(false)
  })

  it('tabs match 氚云 FormTab nonsupport (allow subTable/column/description)', () => {
    expect(isAllowedInTabs('input')).toBe(true)
    expect(isAllowedInTabs('column')).toBe(true)
    expect(isAllowedInTabs('subTable')).toBe(true)
    expect(isAllowedInTabs('description')).toBe(true)
    expect(isAllowedInTabs('tabs')).toBe(false)
    expect(isAllowedInTabs('groupTitle')).toBe(false)
  })

  it('subTable columns match 氚云 FormGridView nonsupport', () => {
    expect(isAllowedInSubTable('input')).toBe(true)
    expect(isAllowedInSubTable('subTable')).toBe(false)
    expect(isAllowedInSubTable('tabs')).toBe(false)
    expect(isAllowedInSubTable('column')).toBe(false)
    expect(isAllowedInSubTable('groupTitle')).toBe(false)
    expect(isAllowedInSubTable('description')).toBe(false)
    expect(isAllowedInSubTable('seqNo')).toBe(false)
    expect(isAllowedInSubTable('createdBy')).toBe(false)
  })
})
