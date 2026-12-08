import { describe, expect, it } from 'vitest'
import { COMPACT_LAYOUT_MAX_WIDTH, labelPositionVars } from '../compactLayout'

describe('compactLayout', () => {
  it('exposes a phone-oriented max width under tablet 720', () => {
    expect(COMPACT_LAYOUT_MAX_WIDTH).toBeLessThan(720)
    expect(COMPACT_LAYOUT_MAX_WIDTH).toBeGreaterThanOrEqual(375)
  })

  it('forceTop overrides left/right to column', () => {
    const left = labelPositionVars('left', {
      labelWidthPx: 100,
      controlHeight: '32px',
      forceTop: true,
    })
    expect(left['--sd-label-position']).toBe('column')
    expect(left['--sd-label-box-width']).toBe('auto')

    const keep = labelPositionVars('left', {
      labelWidthPx: 120,
      controlHeight: '32px',
      forceTop: false,
    })
    expect(keep['--sd-label-position']).toBe('row')
    expect(keep['--sd-label-box-width']).toBe('120px')
  })
})
