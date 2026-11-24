/**
 * 正交正交几何（docs/15）
 * RecalculatePoints 移植自 workflow-designer.10ffab3b.js
 */
import type {
  AssistGuide,
  DockHit,
  FlowEdgeLike,
  FlowNodeLike,
  LabelAnchor,
  Point,
  PortDirection,
  Rect,
  SegmentMid,
  Size,
} from './types'

export type {
  AssistGuide,
  DockHit,
  FlowEdgeLike,
  FlowNodeLike,
  LabelAnchor,
  Point,
  PortDirection,
  Rect,
  SegmentMid,
  Size,
} from './types'

export const NODE_W = 122
export const NODE_H = 42
/** 拖拽辅助线吸附阈值（px）。过小则不同宽度节点难共轴，连线易出碎折 */
export const ASSIST_THRESHOLD = 8
export const MIN_SEGMENT = 20
export const ARROW_LENGTH = 8
/** 参考实现 Line.d.CornerRadius — SVG 折肘圆弧半径 */
export const CORNER_RADIUS = 3
/** 靠近节点外扩边即可吸附（略小于参考实现 20，降低邻端口误吸） */
export const DOCK_DISTANCE_TO_EDGE = 10
/** 贴边后再吸到边中点；收紧以免角落附近串口（参考实现原 10） */
export const DOCK_DISTANCE_TO_EDGE_CENTER = 6
/**
 * 从外侧接近端口时的预吸附（沿法向外延）。
 * 参考实现：靠近边端口即改终点方向、出拐角、箭头指向端口；不必先穿进节点。
 */
export const PORT_APPROACH_OUT = 36
/** 接近端口时沿边方向的容差 */
export const PORT_APPROACH_ALONG = 16
export const PORTS: PortDirection[] = ['top', 'right', 'bottom', 'left']

/** 参考实现方向码 */
export const Dir = {
  Unspecified: undefined as undefined,
  Down: 1 as const,
  Up: -1 as const,
  Left: 2 as const,
  Right: -2 as const,
}

export type DirCode = 1 | -1 | 2 | -2

export const DIR_CODE: Record<PortDirection, DirCode> = {
  bottom: Dir.Down,
  top: Dir.Up,
  left: Dir.Left,
  right: Dir.Right,
}

export const CODE_DIR: Record<DirCode, PortDirection> = {
  [Dir.Down]: 'bottom',
  [Dir.Up]: 'top',
  [Dir.Left]: 'left',
  [Dir.Right]: 'right',
}

export function dirToCode(name: string | number | undefined): DirCode {
  if (typeof name === 'number' && (name === 1 || name === -1 || name === 2 || name === -2))
    return name
  return DIR_CODE[name as PortDirection] ?? Dir.Down
}

export function codeToDir(code: number | undefined): PortDirection {
  return CODE_DIR[code as DirCode] || 'bottom'
}

export function oppositeDir(code: number | undefined): DirCode | undefined {
  if (code === Dir.Up)
    return Dir.Down
  if (code === Dir.Down)
    return Dir.Up
  if (code === Dir.Left)
    return Dir.Right
  if (code === Dir.Right)
    return Dir.Left
  return Dir.Unspecified
}

/** 偶数化，避免奇数宽高导致中心落在半像素（文字/边框发虚） */
export function evenPx(n: number): number {
  const v = Math.round(Number(n) || 0)
  return v % 2 === 0 ? v : v + 1
}

/** 按标题估算节点尺寸（贴近参考实现长标题变宽）；宽高取偶保证整数中心 */
export function measureNodeSize(
  name?: string,
  overrides: { width?: number, height?: number } = {},
): Size {
  const ow = Number(overrides.width)
  const oh = Number(overrides.height)
  if (ow > 0 && oh > 0)
    return { w: evenPx(ow), h: evenPx(oh) }
  const text = String(name || '')
  let textW = 0
  for (const ch of text)
    textW += /[\u4e00-\u9fff]/.test(ch) ? 14 : 8
  const w = evenPx(Math.max(NODE_W, Math.min(220, Math.round(10 + 18 + 8 + textW + 12))))
  const h = w > 150 ? (w > 176 ? 44 : 48) : NODE_H
  return { w, h }
}

export function nodeRect(node?: FlowNodeLike | null): Rect {
  /** 兼容已算好的 Rect（w/h）与节点（width/height），避免二次 nodeRect 把尺寸打回默认 122 */
  const raw = node as (FlowNodeLike & { w?: number; h?: number }) | null | undefined
  const width = Number(raw?.width ?? raw?.w) || 0
  const height = Number(raw?.height ?? raw?.h) || 0
  const size = measureNodeSize(raw?.name, {
    width: width > 0 ? width : undefined,
    height: height > 0 ? height : undefined,
  })
  const x = Number(raw?.x) || 0
  const y = Number(raw?.y) || 0
  return {
    x,
    y,
    w: size.w,
    h: size.h,
    cx: x + size.w / 2,
    cy: y + size.h / 2,
  }
}

/** 端口点：边中点；坐标取整，避免半像素描边/文字发虚 */
export function portPoint(rect: Rect, dirName: string | number): Point {
  const dir = typeof dirName === 'number' ? dirName : dirToCode(dirName)
  if (dir === Dir.Up)
    return { x: Math.round(rect.cx), y: Math.round(rect.y) }
  if (dir === Dir.Left)
    return { x: Math.round(rect.x), y: Math.round(rect.cy) }
  if (dir === Dir.Right)
    return { x: Math.round(rect.x + rect.w), y: Math.round(rect.cy) }
  return { x: Math.round(rect.cx), y: Math.round(rect.y + rect.h) }
}

export function offsetForDir(dirName: string | number): Point {
  const dir = typeof dirName === 'number' ? dirName : dirToCode(dirName)
  if (dir === Dir.Up)
    return { x: 0.5, y: 0 }
  if (dir === Dir.Left)
    return { x: 0, y: 0.5 }
  if (dir === Dir.Right)
    return { x: 1, y: 0.5 }
  return { x: 0.5, y: 1 }
}

export function pointFromOffset(rect: Rect, offset?: Partial<Point> | null): Point {
  return {
    x: rect.x + (offset?.x ?? 0.5) * rect.w,
    y: rect.y + (offset?.y ?? 0.5) * rect.h,
  }
}

/**
 * 参考实现 RecalculatePoints(startDir, endDir, startPoint, endPoint)
 */
export function recalculatePoints(
  e: number | undefined,
  t: number | undefined,
  n: Point,
  a: Point,
): Point[] {
  const i = { MinSegementLength: MIN_SEGMENT, ArrowLength: ARROW_LENGTH }
  const s = Dir
  const o = n.x
  const r = n.y
  const c = a.x
  const l = a.y
  const u = [{ x: n.x, y: n.y }]

  if (o === c && r === l && e === t) {
    switch (e) {
      case s.Left:
        u.push({ x: n.x - 20, y: n.y })
        break
      case s.Right:
        u.push({ x: n.x + 20, y: n.y })
        break
      case s.Up:
        u.push({ x: n.x, y: n.y - 20 })
        break
      case s.Down:
        u.push({ x: n.x, y: n.y + 20 })
        break
      default:
        break
    }
    u.push({ x: a.x, y: a.y })
    return u
  }

  switch (e) {
    case s.Up:
      switch (t) {
        case s.Left:
          if (l < r && o < c)
            u.push({ x: o, y: l })
          else if (l < r && c <= o) {
            u.push({ x: o, y: r / 2 + l / 2 })
            u.push({ x: c - i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c - i.MinSegementLength, y: l })
          }
          else if (r <= l && c <= o) {
            u.push({ x: o, y: r - i.MinSegementLength })
            u.push({ x: c - i.MinSegementLength, y: r - i.MinSegementLength })
            u.push({ x: c - i.MinSegementLength, y: l })
          }
          else {
            u.push({ x: o, y: r - i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: r - i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: l })
          }
          break
        case s.Down:
          if (l < r - i.MinSegementLength) {
            u.push({ x: o, y: r / 2 + l / 2 })
            u.push({ x: c, y: r / 2 + l / 2 })
          }
          else if (!(c === o && l < r)) {
            u.push({ x: o, y: r - i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: r - i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: l + i.MinSegementLength })
            u.push({ x: c, y: l + i.MinSegementLength })
          }
          break
        case s.Right:
          if (l < r && o < c) {
            u.push({ x: o, y: r / 2 + l / 2 })
            u.push({ x: c + i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c + i.MinSegementLength, y: l })
          }
          else if (l < r && c <= o) {
            u.push({ x: o, y: l })
          }
          else if (r <= l && c <= o) {
            u.push({ x: o, y: r - i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: r - i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: l })
          }
          else {
            u.push({ x: o, y: r - i.MinSegementLength })
            u.push({ x: c + i.MinSegementLength, y: r - i.MinSegementLength })
            u.push({ x: c + i.MinSegementLength, y: l })
            u.push({ x: c + i.ArrowLength, y: l })
          }
          break
        case s.Up:
          if (l < r) {
            u.push({ x: o, y: l - i.MinSegementLength })
            u.push({ x: c, y: l - i.MinSegementLength })
          }
          else {
            u.push({ x: o, y: r - i.MinSegementLength })
            u.push({ x: c, y: r - i.MinSegementLength })
          }
          break
        default:
          break
      }
      break
    case s.Down:
      switch (t) {
        case s.Left:
          if (c < o && l < r) {
            u.push({ x: o, y: r + i.MinSegementLength })
            u.push({ x: c - i.MinSegementLength, y: r + i.MinSegementLength })
            u.push({ x: c - i.MinSegementLength, y: l })
          }
          else if (c < o && r < l) {
            u.push({ x: o, y: r / 2 + l / 2 })
            u.push({ x: c - i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c - i.MinSegementLength, y: l })
          }
          else if (o <= c && l <= r) {
            u.push({ x: o, y: r + i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: r + i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: l })
          }
          else {
            u.push({ x: o, y: l })
          }
          break
        case s.Down:
          if (l < r) {
            u.push({ x: o, y: r + i.MinSegementLength })
            u.push({ x: c, y: r + i.MinSegementLength })
          }
          else {
            u.push({ x: o, y: l + i.MinSegementLength })
            u.push({ x: c, y: l + i.MinSegementLength })
          }
          break
        case s.Right:
          if (c < o && l < r) {
            u.push({ x: o, y: r + i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: r + i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: l })
          }
          else if (c < o && r < l) {
            u.push({ x: o, y: l })
          }
          else {
            if (o <= c && l <= r) {
              u.push({ x: o, y: r + i.MinSegementLength })
              u.push({ x: c + i.MinSegementLength, y: r + i.MinSegementLength })
            }
            else {
              u.push({ x: o, y: r / 2 + l / 2 })
              u.push({ x: c + i.MinSegementLength, y: r / 2 + l / 2 })
            }
            u.push({ x: c + i.MinSegementLength, y: l })
          }
          break
        case s.Up:
          if (l - i.MinSegementLength < r) {
            u.push({ x: o, y: r + i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: r + i.MinSegementLength })
            u.push({ x: o / 2 + c / 2, y: l - i.MinSegementLength })
            u.push({ x: c, y: l - i.MinSegementLength })
          }
          else if (!(c === o && r < l)) {
            u.push({ x: o, y: r / 2 + l / 2 })
            u.push({ x: c, y: r / 2 + l / 2 })
          }
          break
        default:
          break
      }
      break
    case s.Left:
      switch (t) {
        case s.Left:
          if (c < o) {
            u.push({ x: c - i.MinSegementLength, y: r })
            u.push({ x: c - i.MinSegementLength, y: l })
          }
          else {
            u.push({ x: o - i.MinSegementLength, y: r })
            u.push({ x: o - i.MinSegementLength, y: l })
          }
          break
        case s.Down:
          if (c < o && l < r)
            u.push({ x: c, y: r })
          else if (c < o && r <= l) {
            u.push({ x: o / 2 + c / 2, y: r })
            u.push({ x: o / 2 + c / 2, y: l + i.MinSegementLength })
            u.push({ x: c, y: l + i.MinSegementLength })
          }
          else if (o <= c && l <= r) {
            u.push({ x: o - i.MinSegementLength, y: r })
            u.push({ x: o - i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c, y: r / 2 + l / 2 })
          }
          else {
            u.push({ x: o - i.MinSegementLength, y: r })
            u.push({ x: o - i.MinSegementLength, y: l + i.MinSegementLength })
            u.push({ x: c, y: l + i.MinSegementLength })
          }
          break
        case s.Right:
          if (c < o - i.MinSegementLength) {
            u.push({ x: o / 2 + c / 2, y: r })
            u.push({ x: o / 2 + c / 2, y: l })
          }
          else if (!(c < o && l === r)) {
            u.push({ x: o - i.MinSegementLength, y: r })
            u.push({ x: o - i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c + i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c + i.MinSegementLength, y: l })
          }
          break
        case s.Up:
          if (o < c && l < r) {
            u.push({ x: o - i.MinSegementLength, y: r })
            u.push({ x: o - i.MinSegementLength, y: l - i.MinSegementLength })
            u.push({ x: c, y: l - i.MinSegementLength })
          }
          else if (c <= o && l <= r) {
            u.push({ x: o / 2 + c / 2, y: r })
            u.push({ x: o / 2 + c / 2, y: l - i.MinSegementLength })
            u.push({ x: c, y: l - i.MinSegementLength })
          }
          else if (c < o && r < l) {
            u.push({ x: c, y: r })
          }
          else {
            u.push({ x: o - i.MinSegementLength, y: r })
            u.push({ x: o - i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c, y: r / 2 + l / 2 })
          }
          break
        default:
          break
      }
      break
    case s.Right:
      switch (t) {
        case s.Left:
          if (c - i.MinSegementLength < o) {
            u.push({ x: o + i.MinSegementLength, y: r })
            u.push({ x: o + i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c - i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c - i.MinSegementLength, y: l })
          }
          else if (!(o < c && l === r)) {
            u.push({ x: o / 2 + c / 2, y: r })
            u.push({ x: o / 2 + c / 2, y: l })
          }
          break
        case s.Down:
          if (c < o && l < r) {
            u.push({ x: o + i.MinSegementLength, y: r })
            u.push({ x: o + i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c, y: r / 2 + l / 2 })
          }
          else if (c < o && r <= l) {
            u.push({ x: o + i.MinSegementLength, y: r })
            u.push({ x: o + i.MinSegementLength, y: l + i.MinSegementLength })
            u.push({ x: c, y: l + i.MinSegementLength })
          }
          else if (o <= c && l <= r) {
            u.push({ x: c, y: r })
          }
          else {
            u.push({ x: o / 2 + c / 2, y: r })
            u.push({ x: o / 2 + c / 2, y: l + i.MinSegementLength })
            u.push({ x: c, y: l + i.MinSegementLength })
          }
          break
        case s.Right:
          if (c < o) {
            u.push({ x: o + i.MinSegementLength, y: r })
            u.push({ x: o + i.MinSegementLength, y: l })
          }
          else {
            u.push({ x: c + i.MinSegementLength, y: r })
            u.push({ x: c + i.MinSegementLength, y: l })
          }
          break
        case s.Up:
          if (o < c && l < r) {
            u.push({ x: o / 2 + c / 2, y: r })
            u.push({ x: o / 2 + c / 2, y: l - i.MinSegementLength })
            u.push({ x: c, y: l - i.MinSegementLength })
          }
          else if (c <= o && l <= r) {
            u.push({ x: o + i.MinSegementLength, y: r })
            u.push({ x: o + i.MinSegementLength, y: l - i.MinSegementLength })
            u.push({ x: c, y: l - i.MinSegementLength })
          }
          else if (c < o && r < l) {
            u.push({ x: o + i.MinSegementLength, y: r })
            u.push({ x: o + i.MinSegementLength, y: r / 2 + l / 2 })
            u.push({ x: c, y: r / 2 + l / 2 })
          }
          else {
            u.push({ x: c, y: r })
          }
          break
        default:
          break
      }
      break
    default:
      break
  }

  u.push({ x: c, y: l })
  for (let d = u.length - 1; d >= 2; d -= 1) {
    if (
      (u[d].x === u[d - 1].x && u[d - 1].x === u[d - 2].x)
      || (u[d].y === u[d - 1].y && u[d - 1].y === u[d - 2].y)
    )
      u.splice(d - 1, 1)
  }
  return u
}

export function autoOrthoPoints(fromNode: FlowNodeLike, toNode: FlowNodeLike, startDir: string | number = 'bottom', endDir: string | number = 'top'): Point[] {
  const a = nodeRect(fromNode)
  const b = nodeRect(toNode)
  const startCode = typeof startDir === 'number' ? startDir : dirToCode(startDir)
  const endCode = typeof endDir === 'number' ? endDir : dirToCode(endDir)
  let start = portPoint(a, startCode)
  let end = portPoint(b, endCode)
  // 近共轴时并到同一条中线，消掉 1~2px 残留碎折（参考实现主路径同轴直线）
  const COLINEAR = 2
  const verticalPair = (startCode === Dir.Down || startCode === Dir.Up)
    && (endCode === Dir.Down || endCode === Dir.Up)
  const horizontalPair = (startCode === Dir.Left || startCode === Dir.Right)
    && (endCode === Dir.Left || endCode === Dir.Right)
  if (verticalPair && Math.abs(start.x - end.x) <= COLINEAR) {
    const x = Math.round((start.x + end.x) / 2)
    start = { x, y: start.y }
    end = { x, y: end.y }
  }
  else if (horizontalPair && Math.abs(start.y - end.y) <= COLINEAR) {
    const y = Math.round((start.y + end.y) / 2)
    start = { x: start.x, y }
    end = { x: end.x, y }
  }
  return recalculatePoints(startCode, endCode, start, end)
}

export function edgeHasCondition(edge?: FlowEdgeLike | null): boolean {
  if (!edge)
    return false
  if (edge.conditionType === 'else' || edge.isDefault)
    return true
  if (edge.conditionType === 'formula')
    return true
  const formula = edge.formula || edge.condition || ''
  return Boolean(String(formula).trim())
}

/**
 * FixedPoint 折线：中间折点保留，但起终点必须始终贴在当前端口上
 * （参考实现 setPoints 用 offsetToStart/EndActivity 重锚）
 */
export function reanchorFixedPoints(points: Point[], start: Point, end: Point): Point[] {
  if (!Array.isArray(points) || points.length < 2)
    return [{ ...start }, { ...end }]
  const next = points.map(p => ({ x: Number(p.x), y: Number(p.y) }))
  const oldStart = next[0]
  const oldEnd = next[next.length - 1]
  if (next.length >= 2) {
    if (oldStart.y === next[1].y)
      next[1] = { x: next[1].x, y: start.y }
    else if (oldStart.x === next[1].x)
      next[1] = { x: start.x, y: next[1].y }
  }
  if (next.length >= 3) {
    const i = next.length - 2
    if (oldEnd.y === next[i].y)
      next[i] = { x: next[i].x, y: end.y }
    else if (oldEnd.x === next[i].x)
      next[i] = { x: end.x, y: next[i].y }
  }
  next[0] = { x: start.x, y: start.y }
  next[next.length - 1] = { x: end.x, y: end.y }
  for (let d = next.length - 1; d >= 2; d -= 1) {
    if (
      (next[d].x === next[d - 1].x && next[d - 1].x === next[d - 2].x)
      || (next[d].y === next[d - 1].y && next[d - 1].y === next[d - 2].y)
    )
      next.splice(d - 1, 1)
  }
  return next
}

export function resolveEdgePoints(edge: FlowEdgeLike, fromNode: FlowNodeLike, toNode: FlowNodeLike): Point[] {
  const startDir = edge?.startDirection || 'bottom'
  const endDir = edge?.endDirection || 'top'
  const start = portPoint(nodeRect(fromNode), startDir)
  const end = portPoint(nodeRect(toNode), endDir)
  // FixedPoint=true：保留手拖折点，但端点重锚到端口（不可拖离节点）
  if (edge?.fixedPoint && Array.isArray(edge?.points) && edge.points.length >= 2)
    return reanchorFixedPoints(edge.points, start, end)
  return autoOrthoPoints(fromNode, toNode, startDir, endDir)
}

/**
 * 正交折线 → SVG path（参考实现 Line.draw 同构）
 * 拐角用 `a{R} {R} 0 0 {sweep} {dx} {dy}`，R=CornerRadius=3；
 * 扫掠位按进出段方向判定，避免旧版 roundElbow 向内凹陷。
 */
export function pointsToPath(points?: Point[] | null, cornerRadius = CORNER_RADIUS): string {
  if (!points?.length)
    return ''
  if (points.length === 1)
    return `M${points[0].x},${points[0].y}`
  const R = cornerRadius
  let d = `M${points[0].x},${points[0].y} `
  for (let n = 0; n < points.length - 1; n += 1) {
    const u = points[n]
    const mid = points[n + 1]
    if (n === points.length - 2) {
      d += `L ${mid.x} ${mid.y} `
      break
    }
    const a = points[n + 2]
    const seg1 = Math.abs(u.x - mid.x) + Math.abs(u.y - mid.y)
    const seg2 = Math.abs(mid.x - a.x) + Math.abs(mid.y - a.y)
    const turns = a.x !== u.x && a.y !== u.y
    if (seg1 > 2 * R && seg2 > 2 * R && turns) {
      const c = R * (a.x - u.x) / Math.abs(a.x - u.x)
      const l = R * (a.y - u.y) / Math.abs(a.y - u.y)
      let sweep = 0
      if (
        (u.x > a.x && u.x === mid.x && u.y < a.y)
        || (u.x > a.x && u.y === mid.y && u.y > a.y)
        || (u.x < a.x && u.x === mid.x && u.y > a.y)
        || (u.x < a.x && u.y === mid.y && u.y < a.y)
      )
        sweep = 1
      if (u.x === mid.x)
        d += `L${u.x} ${mid.y - l} `
      else
        d += `L${mid.x - c} ${u.y} `
      d += `a${R} ${R} 0 0 ${sweep} ${c} ${l} `
    }
    else {
      d += `L ${mid.x} ${mid.y} `
    }
  }
  return d.trim()
}

/**
 * 拖线时推断终点方向（参考实现 Line.setPoints 内联逻辑）
 * 未达 MinSegementLength 时保持「同侧」方向，避免左右乱跳导致预览不流畅。
 */
export function inferEndDirection(startDirName: string | number, start: Point, end: Point): PortDirection {
  const startCode = typeof startDirName === 'number' ? startDirName : dirToCode(startDirName)
  const o = start.x
  const r = start.y
  const c = end.x
  const l = end.y
  switch (startCode) {
    case Dir.Up:
      return l < r - MIN_SEGMENT ? 'bottom' : 'top'
    case Dir.Down:
      return l > r + MIN_SEGMENT ? 'top' : 'bottom'
    case Dir.Left:
      return c < o - MIN_SEGMENT ? 'right' : 'left'
    case Dir.Right:
      return c > o + MIN_SEGMENT ? 'left' : 'right'
    default:
      return 'top'
  }
}

/**
 * 参考实现 Workflow.calculateDockActivity 同构：
 * 1) 指针在节点内 → 按更近的边贴靠（Left/Right/Up/Down）
 * 2) 否则在外扩 DockDistanceToEdge 内 → 贴最近外缘
 * 3) 贴边点距边中心 ≤ DockDistanceToEdgeCenter → 吸到边中点（四端口）
 */
export function calculateDock(nodes: FlowNodeLike[], worldX: number, worldY: number, excludeId = '', options: { allowStart?: boolean } = {}): DockHit | null {
  const allowStart = !!options.allowStart
  let dock: DockHit | null = null
  for (const node of nodes) {
    if (!node.id || (excludeId && node.id === excludeId))
      continue
    if (!allowStart && node.nodeType === 'start')
      continue
    const r = nodeRect(node)
    if (worldX > r.x && worldX < r.x + r.w && worldY > r.y && worldY < r.y + r.h) {
      const ex = (worldX - r.x) / r.w
      const ey = (worldY - r.y) / r.h
      if (Math.min(ex, 1 - ex) < Math.min(ey, 1 - ey)) {
        dock = {
          nodeId: node.id,
          direction: ex < 0.5 ? 'left' : 'right',
          x: ex < 0.5 ? r.x : r.x + r.w,
          y: worldY,
        }
      }
      else {
        dock = {
          nodeId: node.id,
          direction: ey < 0.5 ? 'top' : 'bottom',
          x: worldX,
          y: ey < 0.5 ? r.y : r.y + r.h,
        }
      }
    }
  }
  if (!dock) {
    for (const node of nodes) {
      const nodeId = node.id
      if (!nodeId || (excludeId && nodeId === excludeId))
        continue
      if (!allowStart && node.nodeType === 'start')
        continue
      const r = nodeRect(node)
      const pad = DOCK_DISTANCE_TO_EDGE
      if (
        worldX >= r.x - pad && worldX <= r.x + r.w + pad
        && worldY >= r.y - pad && worldY <= r.y + r.h + pad
      ) {
        // 含贴边/四角：按距哪条边更近决定方向（避免落在 left/right 端口上却被判成 top/bottom）
        const distL = Math.abs(worldX - r.x)
        const distR = Math.abs(worldX - (r.x + r.w))
        const distT = Math.abs(worldY - r.y)
        const distB = Math.abs(worldY - (r.y + r.h))
        const min = Math.min(distL, distR, distT, distB)
        if (min === distL) {
          dock = {
            nodeId,
            direction: 'left',
            x: r.x,
            y: Math.max(r.y, Math.min(worldY, r.y + r.h)),
          }
        }
        else if (min === distR) {
          dock = {
            nodeId,
            direction: 'right',
            x: r.x + r.w,
            y: Math.max(r.y, Math.min(worldY, r.y + r.h)),
          }
        }
        else if (min === distT) {
          dock = {
            nodeId,
            direction: 'top',
            x: Math.max(r.x, Math.min(worldX, r.x + r.w)),
            y: r.y,
          }
        }
        else {
          dock = {
            nodeId,
            direction: 'bottom',
            x: Math.max(r.x, Math.min(worldX, r.x + r.w)),
            y: r.y + r.h,
          }
        }
      }
    }
  }
  if (dock) {
    const node = nodes.find(n => n.id === dock.nodeId)
    if (node) {
      const r = nodeRect(node)
      if (Math.abs(r.cx - dock.x) <= DOCK_DISTANCE_TO_EDGE_CENTER)
        dock.x = r.cx
      else if (Math.abs(r.cy - dock.y) <= DOCK_DISTANCE_TO_EDGE_CENTER)
        dock.y = r.cy
    }
  }
  return dock
}

/**
 * 从节点外侧接近四端口时预吸附到端口中心（不含节点内部）。
 * 用于拖线预览提前切换 endDirection / 拐角 / 箭头朝向。
 */
export function approachPortDock(nodes: FlowNodeLike[], worldX: number, worldY: number, excludeId = '', options: { out?: number, along?: number, allowStart?: boolean } = {}): DockHit | null {
  const out = options.out ?? PORT_APPROACH_OUT
  const along = options.along ?? PORT_APPROACH_ALONG
  const allowStart = !!options.allowStart
  let best: DockHit | null = null
  let bestScore = Infinity
  for (const node of nodes) {
    if (!node.id || (excludeId && node.id === excludeId))
      continue
    if (!allowStart && node.nodeType === 'start')
      continue
    const r = nodeRect(node)
    // 已在节点内：交给 calculateDock，避免与内侧逻辑抢
    if (worldX > r.x && worldX < r.x + r.w && worldY > r.y && worldY < r.y + r.h)
      continue
    for (const direction of PORTS) {
      const p = portPoint(r, direction)
      let ok = false
      let outward = 0
      if (direction === 'left' && worldX <= p.x && p.x - worldX <= out && Math.abs(worldY - p.y) <= along) {
        ok = true
        outward = p.x - worldX
      }
      else if (direction === 'right' && worldX >= p.x && worldX - p.x <= out && Math.abs(worldY - p.y) <= along) {
        ok = true
        outward = worldX - p.x
      }
      else if (direction === 'top' && worldY <= p.y && p.y - worldY <= out && Math.abs(worldX - p.x) <= along) {
        ok = true
        outward = p.y - worldY
      }
      else if (direction === 'bottom' && worldY >= p.y && worldY - p.y <= out && Math.abs(worldX - p.x) <= along) {
        ok = true
        outward = worldY - p.y
      }
      if (!ok)
        continue
      const alongDist = direction === 'left' || direction === 'right'
        ? Math.abs(worldY - p.y)
        : Math.abs(worldX - p.x)
      const score = outward + alongDist * 0.75
      if (score < bestScore) {
        bestScore = score
        best = { nodeId: node.id, direction, x: p.x, y: p.y }
      }
    }
  }
  return best
}

/** 拖拽连线预览折点（end 可为吸附后的端口点） */
export function draftOrthoPoints(fromNode: FlowNodeLike, startDirName: string | number, endPoint: Point, endDirName?: string | number): Point[] {
  const start = portPoint(nodeRect(fromNode), startDirName || 'bottom')
  const end = { x: Math.round(endPoint.x), y: Math.round(endPoint.y) }
  const endDir = endDirName || inferEndDirection(startDirName || 'bottom', start, end)
  return recalculatePoints(dirToCode(startDirName || 'bottom'), dirToCode(endDir), start, end)
}

export function arrowPolygon(points?: Point[] | null, size = 7): string {
  if (!points || points.length < 2)
    return ''
  const end = points[points.length - 1]
  const prev = points[points.length - 2]
  const dx = end.x - prev.x
  const dy = end.y - prev.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const bx = end.x - ux * size
  const by = end.y - uy * size
  const px = -uy
  const py = ux
  const half = size * 0.55
  return `${end.x},${end.y} ${bx + px * half},${by + py * half} ${bx - px * half},${by - py * half}`
}

/**
 * 将点投影到正交折线最近位置（参考实现连线标签拖拽同构）：
 * 水平段只改 x，竖直段只改 y；过拐点自动换段/换轴。
 */
export function projectOntoPolyline(points: Point[] | null | undefined, worldX: number, worldY: number): LabelAnchor {
  if (!points || points.length < 2)
    return { x: worldX, y: worldY, segmentIndex: 0, horizontal: true }
  let best = null
  let bestDist = Infinity
  for (let l = 0; l < points.length - 1; l += 1) {
    const a = points[l]
    const b = points[l + 1]
    const horizontal = a.y === b.y
    let u
    let d
    if (horizontal) {
      const minX = Math.min(a.x, b.x)
      const maxX = Math.max(a.x, b.x)
      u = { x: worldX, y: a.y }
      if (worldX <= minX || worldX >= maxX) {
        u.x = worldX <= minX ? minX : maxX
        d = (worldY - u.y) ** 2 + (worldX - u.x) ** 2
      }
      else {
        d = (worldY - u.y) ** 2
      }
    }
    else {
      const minY = Math.min(a.y, b.y)
      const maxY = Math.max(a.y, b.y)
      u = { x: a.x, y: worldY }
      if (worldY <= minY || worldY >= maxY) {
        u.y = worldY <= minY ? minY : maxY
        d = (worldX - u.x) ** 2 + (worldY - u.y) ** 2
      }
      else {
        d = (worldX - u.x) ** 2
      }
    }
    if (l === 0 || d < bestDist) {
      bestDist = d
      best = { x: u.x, y: u.y, segmentIndex: l, horizontal }
    }
  }
  return best || { x: worldX, y: worldY, segmentIndex: 0, horizontal: true }
}

/**
 * 折线上按弧长比例取点（ratio 0→1）。
 * 用于回放圆点沿正交折线滑行（对齐 X6 atConnectionRatio）。
 */
export function pointAtPolylineRatio(points: Point[] | null | undefined, ratio = 0): LabelAnchor {
  if (!points?.length)
    return { x: 0, y: 0, segmentIndex: 0, horizontal: true }
  if (points.length === 1)
    return { x: points[0].x, y: points[0].y, segmentIndex: 0, horizontal: true }
  const t = Math.min(1, Math.max(0, Number(ratio) || 0))
  let total = 0
  const lens = []
  for (let i = 0; i < points.length - 1; i += 1) {
    const len = Math.hypot(points[i + 1].x - points[i].x, points[i + 1].y - points[i].y)
    lens.push(len)
    total += len
  }
  if (total <= 0) {
    return {
      x: points[0].x,
      y: points[0].y,
      segmentIndex: 0,
      horizontal: points[0].y === points[1]?.y,
    }
  }
  let remain = total * t
  for (let i = 0; i < lens.length; i += 1) {
    if (remain <= lens[i] || i === lens.length - 1) {
      const u = lens[i] ? remain / lens[i] : 0
      const a = points[i]
      const b = points[i + 1]
      const clamped = Math.min(1, Math.max(0, u))
      return {
        x: a.x + (b.x - a.x) * clamped,
        y: a.y + (b.y - a.y) * clamped,
        segmentIndex: i,
        horizontal: a.y === b.y,
      }
    }
    remain -= lens[i]
  }
  const last = points[points.length - 1]
  return { x: last.x, y: last.y, segmentIndex: points.length - 2, horizontal: true }
}

/** 折线路径中点（沿边长一半），标签默认位置 */
export function polylineMidpoint(points: Point[] | null | undefined): LabelAnchor {
  return pointAtPolylineRatio(points, 0.5)
}

/** 标签占位估算（13px 字号 + padding），用于判断段是否够长 */
export function estimateLabelSize(text?: string | null): Size {
  const s = String(text || '')
  let w = 0
  for (const ch of s) {
    // 中文约 13px，英文/数字约 7.5px
    w += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? 13 : 7.5
  }
  return {
    w: Math.max(32, Math.round(w + 16)),
    h: 22,
  }
}

function segmentLen(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

function segmentMid(points: Point[], index: number): LabelAnchor {
  const a = points[index]
  const b = points[index + 1]
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    segmentIndex: index,
    horizontal: a.y === b.y,
  }
}

/**
 * 当前段放不下文字时，改放到足够长的对向段（参考实现：水平段变短 → 标签挪到竖直段）。
 */
export function relocateLabelIfSegmentTooShort(points: Point[], anchor: LabelAnchor, labelText?: string): LabelAnchor {
  if (!points || points.length < 2 || !anchor)
    return anchor || polylineMidpoint(points)
  const a = points[anchor.segmentIndex]
  const b = points[anchor.segmentIndex + 1]
  if (!a || !b)
    return polylineMidpoint(points)
  const { w, h } = estimateLabelSize(labelText)
  const len = segmentLen(a, b)
  const need = anchor.horizontal ? w : h
  if (len >= need + 2)
    return { ...anchor, x: a.y === b.y ? anchor.x : a.x, y: a.y === b.y ? a.y : anchor.y }

  const preferHorizontal = !anchor.horizontal
  let best = null
  let bestScore = Infinity
  for (let i = 0; i < points.length - 1; i += 1) {
    const p = points[i]
    const q = points[i + 1]
    const horizontal = p.y === q.y
    if (horizontal !== preferHorizontal)
      continue
    const L = segmentLen(p, q)
    const needAlt = horizontal ? w : h
    if (L < needAlt + 2)
      continue
    const mid = segmentMid(points, i)
    const dist = (mid.x - anchor.x) ** 2 + (mid.y - anchor.y) ** 2
    const score = dist - L
    if (score < bestScore) {
      bestScore = score
      best = mid
    }
  }
  if (best)
    return best

  // 对向段都不够：退而求最长可容纳段，再不行用路径中点
  let longest = null
  let longestLen = -1
  for (let i = 0; i < points.length - 1; i += 1) {
    const p = points[i]
    const q = points[i + 1]
    const horizontal = p.y === q.y
    const L = segmentLen(p, q)
    const needAlt = horizontal ? w : h
    if (L < needAlt + 2)
      continue
    if (L > longestLen) {
      longestLen = L
      longest = segmentMid(points, i)
    }
  }
  return longest || polylineMidpoint(points)
}

/**
 * 解析标签锚点：已设置 textX/Y 则投影到当前折线（随线移动）；否则取路径中点。
 * 若所在段宽度/高度不够放下文字，自动改放到对向足够长的段（正交）。
 */
export function resolveLabelAnchor(points: Point[], textX?: number | null, textY?: number | null, labelText = ''): LabelAnchor {
  if (!points || points.length < 2)
    return { x: 0, y: 0, segmentIndex: 0, horizontal: true }
  const has = textX != null && textY != null && !(Number(textX) === 0 && Number(textY) === 0)
  const raw = has
    ? projectOntoPolyline(points, Number(textX), Number(textY))
    : polylineMidpoint(points)
  if (!String(labelText || '').trim())
    return raw
  return relocateLabelIfSegmentTooShort(points, raw, labelText)
}

function samePoint(a: Point, b: Point, eps = 0.5): boolean {
  return Math.abs(a.x - b.x) <= eps && Math.abs(a.y - b.y) <= eps
}

/** 与当前段在指定端点相接的邻段 */
function neighborSegmentAtCorner(points: Point[], seg: number, corner: Point): number {
  for (let i = 0; i < points.length - 1; i += 1) {
    if (i === seg)
      continue
    if (samePoint(points[i], corner) || samePoint(points[i + 1], corner))
      return i
  }
  return -1
}

/** 把点夹紧到指定段上（换段后用，避免外侧光标立刻弹回原段） */
function clampToSegment(points: Point[], seg: number, worldX: number, worldY: number): LabelAnchor {
  const a = points[seg]
  const b = points[seg + 1]
  if (a.y === b.y) {
    const minX = Math.min(a.x, b.x)
    const maxX = Math.max(a.x, b.x)
    return {
      x: Math.max(minX, Math.min(maxX, worldX)),
      y: a.y,
      segmentIndex: seg,
      horizontal: true,
    }
  }
  const minY = Math.min(a.y, b.y)
  const maxY = Math.max(a.y, b.y)
  return {
    x: a.x,
    y: Math.max(minY, Math.min(maxY, worldY)),
    segmentIndex: seg,
    horizontal: false,
  }
}

/**
 * 标签沿折线滑动（粘住当前段）：
 * - 水平段只跟 x，竖直段只跟 y
 * - 沿轴向越过端点 → 进入共享拐点的邻段，并夹紧在新段上（单次只过一个拐点）
 */
export function slideLabelOnPolyline(points: Point[], segmentIndex: number, worldX: number, worldY: number): LabelAnchor {
  if (!points || points.length < 2)
    return { x: worldX, y: worldY, segmentIndex: 0, horizontal: true }
  const seg = Math.max(0, Math.min(segmentIndex, points.length - 2))
  const a = points[seg]
  const b = points[seg + 1]
  const horizontal = a.y === b.y
  if (horizontal) {
    const minX = Math.min(a.x, b.x)
    const maxX = Math.max(a.x, b.x)
    if (worldX < minX) {
      const corner = a.x === minX ? a : b
      const next = neighborSegmentAtCorner(points, seg, corner)
      if (next >= 0)
        return clampToSegment(points, next, worldX, worldY)
      return { x: minX, y: a.y, segmentIndex: seg, horizontal: true }
    }
    if (worldX > maxX) {
      const corner = a.x === maxX ? a : b
      const next = neighborSegmentAtCorner(points, seg, corner)
      if (next >= 0)
        return clampToSegment(points, next, worldX, worldY)
      return { x: maxX, y: a.y, segmentIndex: seg, horizontal: true }
    }
    return { x: worldX, y: a.y, segmentIndex: seg, horizontal: true }
  }
  const minY = Math.min(a.y, b.y)
  const maxY = Math.max(a.y, b.y)
  if (worldY < minY) {
    const corner = a.y === minY ? a : b
    const next = neighborSegmentAtCorner(points, seg, corner)
    if (next >= 0)
      return clampToSegment(points, next, worldX, worldY)
    return { x: a.x, y: minY, segmentIndex: seg, horizontal: false }
  }
  if (worldY > maxY) {
    const corner = a.y === maxY ? a : b
    const next = neighborSegmentAtCorner(points, seg, corner)
    if (next >= 0)
      return clampToSegment(points, next, worldX, worldY)
    return { x: a.x, y: maxY, segmentIndex: seg, horizontal: false }
  }
  return { x: a.x, y: worldY, segmentIndex: seg, horizontal: false }
}

/**
 * 段中拖动手柄。参考实现：与节点相连的首/末段不可平移（只能拖端点换端口/节点）。
 * 仅中间段（index 1 .. n-3）可拖。
 */
export function segmentMids(points?: Point[] | null): SegmentMid[] {
  const mids: SegmentMid[] = []
  if (!points?.length)
    return mids
  const lastSeg = points.length - 2
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i]
    const b = points[i + 1]
    const terminal = i === 0 || i === lastSeg
    mids.push({
      index: i,
      x: Math.round((a.x + b.x) / 2),
      y: Math.round((a.y + b.y) / 2),
      horizontal: a.y === b.y,
      vertical: a.x === b.x,
      draggable: !terminal && lastSeg >= 2,
    })
  }
  return mids
}

/**
 * 平移中间段。禁止移动 points[0] / points[last]（端口锚点）。
 */
export function dragSegment(points: Point[], segIndex: number, clientWorldX: number, clientWorldY: number): Point[] {
  const next = points.map(p => ({ ...p }))
  const lastSeg = next.length - 2
  if (segIndex <= 0 || segIndex >= lastSeg || segIndex >= next.length - 1)
    return next
  const a = next[segIndex]
  const b = next[segIndex + 1]
  if (a.y === b.y) {
    const y = Math.round(clientWorldY)
    a.y = y
    b.y = y
  }
  else if (a.x === b.x) {
    const x = Math.round(clientWorldX)
    a.x = x
    b.x = x
  }
  // 双保险：端点不得被改写
  next[0] = { ...points[0] }
  next[next.length - 1] = { ...points[points.length - 1] }
  return next
}

/**
 * 拖拽吸附：左/中/右、上/中/下互吸。
 * 中心对中心加权优先（同阈值下优先共轴），不同宽度节点才能轻松对齐出直线。
 */
export function snapAssist(draggingRect: Rect, others: Rect[], threshold = ASSIST_THRESHOLD): { dx: number, dy: number, guides: AssistGuide[] } {
  let snapDx = 0
  let snapDy = 0
  let bestXScore = threshold + 1
  let bestYScore = threshold + 1
  let bestXDist = threshold + 1
  let bestYDist = threshold + 1
  let guideV = null
  let guideH = null

  const xs = [
    { v: draggingRect.x, center: false },
    { v: draggingRect.cx, center: true },
    { v: draggingRect.x + draggingRect.w, center: false },
  ]
  const ys = [
    { v: draggingRect.y, center: false },
    { v: draggingRect.cy, center: true },
    { v: draggingRect.y + draggingRect.h, center: false },
  ]

  for (const other of others) {
    const o = nodeRect(other)
    const ox = [
      { v: o.x, center: false },
      { v: o.cx, center: true },
      { v: o.x + o.w, center: false },
    ]
    const oy = [
      { v: o.y, center: false },
      { v: o.cy, center: true },
      { v: o.y + o.h, center: false },
    ]
    for (const a of xs) {
      for (const b of ox) {
        const d = Math.abs(b.v - a.v)
        if (d > threshold)
          continue
        // 中心共轴略优先，避免宽节点被左/右缘吸走导致竖线出折
        const score = d - (a.center && b.center ? 1.5 : 0)
        if (score < bestXScore || (score === bestXScore && d < bestXDist)) {
          bestXScore = score
          bestXDist = d
          snapDx = b.v - a.v
          guideV = b.v
        }
      }
    }
    for (const a of ys) {
      for (const b of oy) {
        const d = Math.abs(b.v - a.v)
        if (d > threshold)
          continue
        const score = d - (a.center && b.center ? 1.5 : 0)
        if (score < bestYScore || (score === bestYScore && d < bestYDist)) {
          bestYScore = score
          bestYDist = d
          snapDy = b.v - a.v
          guideH = b.v
        }
      }
    }
  }

  const guides: AssistGuide[] = []
  if (bestXDist <= threshold && guideV != null)
    guides.push({ axis: 'v', at: guideV })
  if (bestYDist <= threshold && guideH != null)
    guides.push({ axis: 'h', at: guideH })

  return {
    dx: bestXDist <= threshold ? snapDx : 0,
    dy: bestYDist <= threshold ? snapDy : 0,
    guides,
  }
}
