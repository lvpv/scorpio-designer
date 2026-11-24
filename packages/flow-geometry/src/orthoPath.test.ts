import { describe, expect, it } from 'vitest'
import {
  autoOrthoPoints,
  evenPx,
  measureNodeSize,
  nodeRect,
  pointsToPath,
  portPoint,
  snapAssist,
} from './orthoPath'

describe('flow-geometry basics', () => {
  it('evenPx rounds to even', () => {
    expect(evenPx(11)).toBe(12)
    expect(evenPx(10)).toBe(10)
  })

  it('measureNodeSize grows with CJK title', () => {
    const short = measureNodeSize('A')
    const long = measureNodeSize('这是一个比较长的节点标题')
    expect(long.w).toBeGreaterThan(short.w)
    expect(long.w % 2).toBe(0)
  })

  it('portPoint sits on rect edge mid', () => {
    const rect = nodeRect({ x: 0, y: 0, width: 122, height: 42, name: 'n' })
    const top = portPoint(rect, 'top')
    expect(top.y).toBe(0)
    expect(top.x).toBe(Math.round(rect.cx))
  })

  it('autoOrthoPoints yields orthogonal polyline', () => {
    const a = { id: 'a', name: 'A', x: 0, y: 0, width: 122, height: 42 }
    const b = { id: 'b', name: 'B', x: 200, y: 120, width: 122, height: 42 }
    const pts = autoOrthoPoints(a, b, 'bottom', 'top')
    expect(pts.length).toBeGreaterThanOrEqual(2)
    const d = pointsToPath(pts)
    expect(d.startsWith('M')).toBe(true)
  })

  it('nodeRect accepts Rect w/h without resetting to default 122', () => {
    const r = nodeRect({ x: 10, y: 20, w: 160, h: 42 } as never)
    expect(r.w).toBe(160)
    expect(r.cx).toBe(10 + 80)
  })

  it('snapAssist prefers center axis when widths differ', () => {
    // 开始 100 宽，经办 160 宽；拖经办使中心接近开始中心
    const start = { name: '开始', x: 370, y: 120, width: 100, height: 42 }
    const fillTrial = nodeRect({
      name: '经办',
      width: 160,
      height: 42,
      x: 337, // cx≈417，开始 cx=420，差 3px
      y: 250,
    })
    const snap = snapAssist(fillTrial, [start])
    expect(snap.dx).toBe(3)
    expect(snap.guides.some((g) => g.axis === 'v')).toBe(true)
  })
})
