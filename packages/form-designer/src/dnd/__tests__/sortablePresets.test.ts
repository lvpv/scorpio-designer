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

  it('forbids nesting layout into column slots', () => {
    expect(isAllowedInLayout('input')).toBe(true)
    expect(isAllowedInLayout('column')).toBe(false)
    expect(isAllowedInLayout('tabs')).toBe(false)
  })

  it('forbids nesting tabs into tabs', () => {
    expect(isAllowedInTabs('input')).toBe(true)
    expect(isAllowedInTabs('column')).toBe(true)
    expect(isAllowedInTabs('tabs')).toBe(false)
  })
})
