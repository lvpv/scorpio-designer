import { describe, expect, it } from 'vitest'
import { clampPanelWidth } from '../panelResize'

describe('clampPanelWidth', () => {
  it('clamps to min/max', () => {
    expect(
      clampPanelWidth(100, { min: 200, max: 400, bench: 1200, other: 320, canvasMin: 360 }),
    ).toBe(200)
    expect(
      clampPanelWidth(500, { min: 200, max: 400, bench: 1200, other: 320, canvasMin: 360 }),
    ).toBe(400)
  })

  it('respects canvas min against bench', () => {
    // bench 800, other 320, canvasMin 360 → max left = 120
    expect(
      clampPanelWidth(300, { min: 200, max: 400, bench: 800, other: 320, canvasMin: 360 }),
    ).toBe(120)
  })

  it('when bench too small, lower follows upper', () => {
    expect(
      clampPanelWidth(200, { min: 200, max: 400, bench: 500, other: 300, canvasMin: 360 }),
    ).toBe(0)
  })
})
