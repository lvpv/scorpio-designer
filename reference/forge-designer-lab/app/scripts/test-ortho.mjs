/**
 * 对照 fixtures/h3yun-ticket-geometry.json 验证 RecalculatePoints
 * 运行：node scripts/test-ortho.mjs
 */
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const geo = JSON.parse(readFileSync(join(root, 'fixtures/h3yun-ticket-geometry.json'), 'utf8'))
const ortho = await import(pathToFileURL(join(root, 'packages/flow-geometry/src/orthoPath.ts')).href)

const {
  recalculatePoints, Dir, portPoint, nodeRect, pointsToPath, CORNER_RADIUS,
  calculateDock, DOCK_DISTANCE_TO_EDGE,
} = ortho

function almost(a, b, eps = 1.5) {
  return Math.abs(a - b) <= eps
}

function pointsClose(got, expect, eps = 1.5) {
  if (got.length !== expect.length)
    return `len ${got.length} != ${expect.length}`
  for (let i = 0; i < got.length; i += 1) {
    if (!almost(got[i].x, expect[i].x, eps) || !almost(got[i].y, expect[i].y, eps))
      return `pt${i} got=(${got[i].x},${got[i].y}) expect=(${expect[i].x},${expect[i].y})`
  }
  return null
}

let failed = 0

// 1) 方向码
const dirOk = Dir.Down === 1 && Dir.Up === -1 && Dir.Left === 2 && Dir.Right === -2
console.log(dirOk ? 'OK dir codes' : 'FAIL dir codes')
if (!dirOk)
  failed += 1

// 2) 共轴竖线：开始 → 填写（精确贴边中点）
const start = geo.activities.find(a => a.code === 'Activity1')
const fill = geo.activities.find(a => a.code === 'Activity2')
const startNode = { x: start.left, y: start.top, width: start.width, height: start.height, name: start.name }
const fillNode = { x: fill.left, y: fill.top, width: fill.width, height: fill.height, name: fill.name }
const sp = portPoint(nodeRect(startNode), 'bottom')
const ep = portPoint(nodeRect(fillNode), 'top')
const line5 = recalculatePoints(Dir.Down, Dir.Up, sp, ep)
const err5 = pointsClose(line5, geo.lines.find(l => l.id === 5).Points, 0.01)
console.log(err5 ? `FAIL line5 ${err5}` : 'OK line5 Start→Fill straight')
if (err5)
  failed += 1

// 3) 右侧回流 Right→Right
const handle = geo.activities.find(a => a.code === 'Activity10')
const handleNode = { x: handle.left, y: handle.top, width: handle.width, height: handle.height, name: handle.name }
const rs = portPoint(nodeRect(handleNode), 'right')
const re = portPoint(nodeRect(fillNode), 'right')
const line18 = recalculatePoints(Dir.Right, Dir.Right, rs, re)
// 端口已取整：允许与氚云半像素样本差 1px
const expect18 = geo.lines.find(l => l.id === 18).Points.map(p => ({
  x: Math.round(p.x),
  y: Math.round(p.y),
}))
const err18 = pointsClose(line18, expect18, 1.01)
console.log(err18 ? `FAIL line18 ${err18}` : 'OK line18 Right→Right reflux')
if (err18)
  failed += 1
else
  console.log('  points', JSON.stringify(line18))

// 3b) 画布可视尺寸必须与边端口同源：有 width/height 时走存宽（偶数化）
const { measureNodeSize, evenPx } = ortho
const textOnly = measureNodeSize(handle.name)
const withSize = measureNodeSize(handle.name, { width: handle.width, height: handle.height })
const expectW = evenPx(handle.width)
const expectH = evenPx(handle.height)
const visualMustMatchPort = withSize.w === expectW
  && withSize.h === expectH
  && Math.abs(rs.x - Math.round(handle.left + handle.width)) <= 1
  && textOnly.w !== handle.width // 回归：标题估算 ≠ 氚云存宽，曾导致悬空
console.log(visualMustMatchPort
  ? 'OK visual size respects stored width (no port gap)'
  : `FAIL size text=${textOnly.w} stored=${withSize.w} expect=${expectW}x${expectH} portX=${rs.x}`)
if (!visualMustMatchPort)
  failed += 1

// 4) 端口落在边上
const midBottom = almost(sp.x, start.X, 0.01) && almost(sp.y, start.top + start.height, 0.01)
console.log(midBottom ? 'OK start bottom port on edge' : `FAIL start bottom port ${JSON.stringify(sp)}`)
if (!midBottom)
  failed += 1

// 5) 终端段不可拖：首/末 mid 非 draggable；dragSegment 不改端点
const { segmentMids, dragSegment } = ortho
const four = [
  { x: 346.5, y: 434 },
  { x: 366.5, y: 434 },
  { x: 366.5, y: 212 },
  { x: 322, y: 212 },
]
const mids = segmentMids(four)
const termOk = mids[0].draggable === false && mids[2].draggable === false && mids[1].draggable === true
console.log(termOk ? 'OK terminal mids not draggable' : `FAIL mids ${JSON.stringify(mids.map(m => m.draggable))}`)
if (!termOk)
  failed += 1
const dragged = dragSegment(four, 0, 400, 100)
const endFixed = dragged[0].x === 346.5 && dragged[0].y === 434 && dragged[3].x === 322
console.log(endFixed ? 'OK dragSegment refuses terminal' : `FAIL ${JSON.stringify(dragged)}`)
if (!endFixed)
  failed += 1

// 6) 圆角折肘：Right→Right 回流应含 a3 3（氚云 CornerRadius=3）
const refluxPts = [
  { x: 346.5, y: 434 },
  { x: 366.5, y: 434 },
  { x: 366.5, y: 212 },
  { x: 322, y: 212 },
]
const refluxPath = pointsToPath(refluxPts)
const arcOk = CORNER_RADIUS === 3
  && /a3 3 0 0 [01]/.test(refluxPath)
  && refluxPath.includes('L363.5') || refluxPath.includes('L363.5 434')
  || /L363\.5/.test(refluxPath)
console.log(arcOk ? 'OK rounded elbow path' : `FAIL path ${refluxPath}`)
if (!arcOk)
  failed += 1
const straightPath = pointsToPath([{ x: 261, y: 112 }, { x: 261, y: 191 }])
const noArcStraight = !/[aA]/.test(straightPath)
console.log(noArcStraight ? 'OK straight no arc' : `FAIL ${straightPath}`)
if (!noArcStraight)
  failed += 1

// 7) 不同宽度：中心吸附优先于左缘（拖到近共轴应吸到 cx=261）
const { snapAssist, ASSIST_THRESHOLD, autoOrthoPoints } = ortho
const wide = { name: '维护人员故障处理', x: 175.5 + 5, y: 410.5, width: 171, height: 47 }
const narrow = { name: '开始', x: 200, y: 70, width: 122, height: 42 }
const trial = nodeRect(wide)
const snap = snapAssist(trial, [narrow], ASSIST_THRESHOLD)
const expectDx = 261 - trial.cx
const snapOk = Math.abs(snap.dx - expectDx) < 0.01 && snap.guides.some(g => g.axis === 'v' && g.at === 261)
console.log(snapOk ? 'OK snapAssist prefers center axis' : `FAIL snap dx=${snap.dx} expect=${expectDx} guides=${JSON.stringify(snap.guides)}`)
if (!snapOk)
  failed += 1

// 8) 拖线吸附：靠近节点外缘应贴边并吸到边中点
const dockTarget = { id: 'T', name: '目标', x: 200, y: 200, width: 122, height: 42, nodeType: 'approver' }
const nearTop = calculateDock([dockTarget], 261, 200 - DOCK_DISTANCE_TO_EDGE + 2, '')
const dockOk = nearTop
  && nearTop.nodeId === 'T'
  && nearTop.direction === 'top'
  && Math.abs(nearTop.x - 261) < 0.01
  && Math.abs(nearTop.y - 200) < 0.01
console.log(dockOk ? 'OK calculateDock snaps to top port' : `FAIL dock ${JSON.stringify(nearTop)}`)
if (!dockOk)
  failed += 1

// 8b) 外侧接近左端口：提前吸到 left，供拖线预览出拐角
const { approachPortDock, draftOrthoPoints, inferEndDirection, portPoint: pp, nodeRect: nr } = ortho
const leftPort = pp(nr(dockTarget), 'left')
const approach = approachPortDock([dockTarget], leftPort.x - 28, leftPort.y, '')
const approachOk = approach
  && approach.direction === 'left'
  && Math.abs(approach.x - leftPort.x) < 0.01
  && Math.abs(approach.y - leftPort.y) < 0.01
console.log(approachOk ? 'OK approachPortDock left' : `FAIL approach ${JSON.stringify(approach)}`)
if (!approachOk)
  failed += 1
const fromNode = { name: 'a', x: 40, y: 40, width: 122, height: 42 }
const startPt = pp(nr(fromNode), 'bottom')
const freeDir = inferEndDirection('bottom', startPt, { x: leftPort.x - 28, y: leftPort.y })
const freePts = draftOrthoPoints(fromNode, 'bottom', { x: leftPort.x - 28, y: leftPort.y }, freeDir)
const dockPts = draftOrthoPoints(fromNode, 'bottom', approach, approach.direction)
const lastFree = freePts[freePts.length - 1]
const prevFree = freePts[freePts.length - 2]
const lastDock = dockPts[dockPts.length - 1]
const prevDock = dockPts[dockPts.length - 2]
const freeArrowDown = Math.abs(lastFree.x - prevFree.x) < 1 && lastFree.y > prevFree.y
const dockArrowRight = Math.abs(lastDock.y - prevDock.y) < 1 && lastDock.x > prevDock.x
const previewOk = freeArrowDown && dockArrowRight
console.log(previewOk ? 'OK approach preview turns arrow to port' : `FAIL free=${JSON.stringify(freePts)} dock=${JSON.stringify(dockPts)}`)
if (!previewOk)
  failed += 1

// 9) 近共轴竖线应压成 2 点直线
const near = autoOrthoPoints(
  { name: 'a', x: 200, y: 70, width: 122, height: 42 },
  { name: 'b', x: 201, y: 191, width: 122, height: 42 },
  'bottom',
  'top',
)
const straight = near.length === 2 && near[0].x === near[1].x
console.log(straight ? 'OK near-colinear autoOrtho straight' : `FAIL near ${JSON.stringify(near)}`)
if (!straight)
  failed += 1

// 10) 标签投影：水平段只改 x；竖直段只改 y；默认中点
const { projectOntoPolyline, polylineMidpoint, resolveLabelAnchor } = ortho
const zPts = [
  { x: 0, y: 0 },
  { x: 0, y: 100 },
  { x: 200, y: 100 },
  { x: 200, y: 200 },
]
const onH = projectOntoPolyline(zPts, 80, 130)
const onV = projectOntoPolyline(zPts, 40, 40)
const mid = polylineMidpoint(zPts)
const midOk = Math.abs(mid.x - 100) < 1 && Math.abs(mid.y - 100) < 1
const hOk = onH.y === 100 && Math.abs(onH.x - 80) < 0.01 && onH.horizontal
const vOk = onV.x === 0 && Math.abs(onV.y - 40) < 0.01 && !onV.horizontal
console.log(hOk && vOk && midOk ? 'OK label project/mid' : `FAIL h=${JSON.stringify(onH)} v=${JSON.stringify(onV)} mid=${JSON.stringify(mid)}`)
if (!(hOk && vOk && midOk))
  failed += 1
const auto = resolveLabelAnchor(zPts, 0, 0)
const pinned = resolveLabelAnchor(zPts, 150, 100)
const anchorOk = Math.abs(auto.x - 100) < 1 && Math.abs(pinned.x - 150) < 0.01 && pinned.y === 100
console.log(anchorOk ? 'OK resolveLabelAnchor' : `FAIL auto=${JSON.stringify(auto)} pinned=${JSON.stringify(pinned)}`)
if (!anchorOk)
  failed += 1

// 竖直段上向右拖：仍粘在竖直段（不跳水平段）；沿轴向过拐点才换段
const { slideLabelOnPolyline } = ortho
const stay = slideLabelOnPolyline(zPts, 0, 80, 40) // seg0 竖直 x=0
const stayOk = stay.x === 0 && Math.abs(stay.y - 40) < 0.01 && stay.segmentIndex === 0
const turn = slideLabelOnPolyline(zPts, 0, 80, 120) // 越过 y=100 进入水平段
const turnOk = turn.y === 100 && turn.segmentIndex === 1 && Math.abs(turn.x - 80) < 0.01
console.log(stayOk && turnOk ? 'OK slideLabel sticky vertical' : `FAIL stay=${JSON.stringify(stay)} turn=${JSON.stringify(turn)}`)
if (!(stayOk && turnOk))
  failed += 1

// 回流线：竖直段向上越过上端，应进入顶水平段（不能误进底水平段）
const reflux = [
  { x: 322, y: 434 },
  { x: 366.5, y: 434 },
  { x: 366.5, y: 212 },
  { x: 322, y: 212 },
]
const upToTop = slideLabelOnPolyline(reflux, 1, 400, 180) // 在竖直段向上拖
const upOk = upToTop.segmentIndex === 2 && upToTop.y === 212 && upToTop.horizontal
const stayV = slideLabelOnPolyline(reflux, 1, 400, 300) // 竖直段上向右拖仍粘住
const stayVOk = stayV.segmentIndex === 1 && stayV.x === 366.5 && !stayV.horizontal
console.log(upOk && stayVOk ? 'OK slideLabel vertical→top horizontal' : `FAIL up=${JSON.stringify(upToTop)} stay=${JSON.stringify(stayV)}`)
if (!(upOk && stayVOk))
  failed += 1

// 水平段过短：标签自动改放到竖直段
const { relocateLabelIfSegmentTooShort } = ortho
const shortH = [
  { x: 0, y: 0 },
  { x: 0, y: 80 },
  { x: 20, y: 80 }, // 水平仅 20px，放不下「文本内容」
  { x: 20, y: 160 },
]
const onShort = projectOntoPolyline(shortH, 10, 80)
const moved = relocateLabelIfSegmentTooShort(shortH, onShort, '文本内容')
const movedOk = !moved.horizontal && moved.segmentIndex !== 1
console.log(movedOk ? 'OK relocate short horizontal→vertical' : `FAIL onShort=${JSON.stringify(onShort)} moved=${JSON.stringify(moved)}`)
if (!movedOk)
  failed += 1

// 11) 等大小保中心：宽高变化后中心取整对齐
function equalSizePreserveCenter(nodes, targetW, targetH) {
  return nodes.map((n) => {
    const r = nodeRect(n)
    const cx = Math.round(r.cx)
    const cy = Math.round(r.cy)
    return {
      ...n,
      width: targetW,
      height: targetH,
      x: cx - targetW / 2,
      y: cy - targetH / 2,
    }
  })
}
// 整像素 + 偶数宽高（与 ensureLayout / measureNodeSize 对齐后的主轴）
const beforeEq = [
  { name: '开始', x: 200, y: 70, width: 122, height: 42 },
  { name: '维护人员故障处理', x: 175, y: 410, width: 172, height: 48 },
  { name: '故障处理合格审查', x: 169, y: 532, width: 184, height: 44 },
]
const afterEq = equalSizePreserveCenter(beforeEq, 122, 42)
const centersOk = afterEq.every((n, i) => {
  const before = Math.round(nodeRect(beforeEq[i]).cx)
  const after = Math.round(nodeRect(n).cx)
  return before === after
})
const axisOk = nodeRect(afterEq[0]).cx === nodeRect(afterEq[1]).cx
  && nodeRect(afterEq[0]).cx === nodeRect(afterEq[2]).cx
console.log(centersOk && axisOk ? 'OK equalSize preserves centers / shared axis' : `FAIL after=${JSON.stringify(afterEq)}`)
if (!(centersOk && axisOk))
  failed += 1

if (failed) {
  console.error(`\n${failed} failed`)
  process.exit(1)
}
console.log('\nall passed')
