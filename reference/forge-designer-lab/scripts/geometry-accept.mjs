/**
 * 并排几何验收：氚云 Runtime Points vs Forge RecalculatePoints
 * 产出 docs/evidence/h3yun-vs-forge-ortho.svg + report.json
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { recalculatePoints } from '../packages/flow-geometry/dist/orthoPath.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const fixture = JSON.parse(readFileSync(join(root, 'fixtures/h3yun-ticket-geometry.json'), 'utf8'))
const outDir = join(root, 'docs/evidence')
mkdirSync(outDir, { recursive: true })

function ptsEq(a, b, eps = 0.51) {
  if (!a || !b || a.length !== b.length) return false
  return a.every((p, i) => Math.abs(p.x - b[i].x) <= eps && Math.abs(p.y - b[i].y) <= eps)
}

function pathD(points) {
  if (!points?.length) return ''
  return points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
}

const comparisons = []
for (const line of fixture.lines) {
  const start = line.Points[0]
  const end = line.Points[line.Points.length - 1]
  const forge = recalculatePoints(line.startDirection, line.endDirection, start, end)
  const pass = ptsEq(forge, line.Points)
  comparisons.push({
    id: line.id,
    pre: line.pre,
    post: line.post,
    startDirection: line.startDirection,
    endDirection: line.endDirection,
    h3yun: line.Points,
    forge,
    pass,
  })
}

const focusIds = [5, 18]
const focused = comparisons.filter(c => focusIds.includes(c.id))
const allPass = comparisons.every(c => c.pass)
const focusPass = focused.every(c => c.pass)

const pad = 40
const panelW = 420
const panelH = 720
const scale = 0.85
const ox = 40
const oy = 20

function panel(title, lines, x0) {
  const nodes = fixture.activities.map((a) => {
    const left = a.left * scale + ox
    const top = a.top * scale + oy
    const w = a.width * scale
    const h = a.height * scale
    return `<rect x="${left}" y="${top}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="#1f2329" stroke-width="1"/>
      <text x="${left + w / 2}" y="${top + h / 2 + 4}" text-anchor="middle" font-size="11" fill="#1f2329" font-family="PingFang SC,sans-serif">${a.name}</text>`
  }).join('\n')

  const edges = lines.map((line) => {
    const d = pathD(line.Points.map(p => ({ x: p.x * scale + ox, y: p.y * scale + oy })))
    const dashed = line.Formula ? ' stroke-dasharray="5,3"' : ''
    return `<path d="${d}" fill="none" stroke="#2d7bff" stroke-width="1.5"${dashed}/>`
  }).join('\n')

  return `
  <g transform="translate(${x0},0)">
    <rect x="0" y="0" width="${panelW}" height="${panelH}" fill="#f6f8fb" stroke="#e5e6eb"/>
    <text x="16" y="28" font-size="14" font-weight="600" fill="#1f2329" font-family="PingFang SC,sans-serif">${title}</text>
    ${nodes}
    ${edges}
  </g>`
}

const h3Lines = fixture.lines
const forgeLines = comparisons.map(c => ({
  ...fixture.lines.find(l => l.id === c.id),
  Points: c.forge,
}))

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${panelW * 2 + pad}" height="${panelH + 48}" viewBox="0 0 ${panelW * 2 + pad} ${panelH + 48}">
  <rect width="100%" height="100%" fill="#fff"/>
  <text x="16" y="${panelH + 32}" font-size="12" fill="#646a73" font-family="PingFang SC,sans-serif">
    故障工单几何并排 · line5/line18 锚点 · ${focusPass ? 'PASS' : 'FAIL'} · all=${allPass ? 'PASS' : 'FAIL'} · ${fixture.capturedAt}
  </text>
  ${panel('氚云 Runtime Points（抽取）', h3Lines, 0)}
  ${panel('Forge RecalculatePoints（同端点/方向）', forgeLines, panelW + pad)}
</svg>
`

writeFileSync(join(outDir, 'h3yun-vs-forge-ortho.svg'), svg)

const report = {
  capturedAt: new Date().toISOString(),
  fixture: 'fixtures/h3yun-ticket-geometry.json',
  focus: focused.map(c => ({ id: c.id, pass: c.pass, h3yun: c.h3yun, forge: c.forge })),
  summary: {
    total: comparisons.length,
    passed: comparisons.filter(c => c.pass).length,
    focusPass,
    allPass,
  },
  lines: comparisons.map(c => ({
    id: c.id,
    pass: c.pass,
    h3yunLen: c.h3yun.length,
    forgeLen: c.forge.length,
  })),
}
writeFileSync(join(outDir, 'geometry-accept-report.json'), `${JSON.stringify(report, null, 2)}\n`)

console.log(JSON.stringify(report.summary, null, 2))
for (const c of focused) {
  console.log(`line${c.id}: ${c.pass ? 'PASS' : 'FAIL'}`)
  if (!c.pass) {
    console.log('  h3yun', JSON.stringify(c.h3yun))
    console.log('  forge', JSON.stringify(c.forge))
  }
}
if (!focusPass)
  process.exit(1)
console.log('geometry-accept OK → docs/evidence/h3yun-vs-forge-ortho.svg')
