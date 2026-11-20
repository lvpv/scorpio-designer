#!/usr/bin/env node
/**
 * 嵌入验收冒烟（docs/17 §8）：fixtures 可读 + embed 导出面 + 回放帧构建
 * 用法：node scripts/embed-smoke.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
let failed = 0

function ok(label) {
  console.log(`  ✓ ${label}`)
}

function fail(label, err) {
  failed += 1
  console.error(`  ✗ ${label}`)
  if (err)
    console.error(`    ${err.message || err}`)
}

function readJson(rel) {
  const path = join(root, rel)
  if (!existsSync(path))
    throw new Error(`missing ${rel}`)
  return JSON.parse(readFileSync(path, 'utf8'))
}

console.log('[1] fixtures')
try {
  const form = readJson('fixtures/form-leave.schema.json')
  if (!form.formName || !Array.isArray(form.components))
    throw new Error('form fixture shape invalid')
  ok(`form-leave: ${form.components.length} fields`)

  const flow = readJson('fixtures/flow-branch.model.json')
  if (!Array.isArray(flow.nodes) || !Array.isArray(flow.edges))
    throw new Error('flow fixture shape invalid')
  ok(`flow-branch: ${flow.nodes.length} nodes / ${flow.edges.length} edges`)

  for (const bpmn of ['fixtures/flow-linear.bpmn', 'fixtures/flow-branch.bpmn', 'fixtures/flow-countersign.bpmn']) {
    const text = readFileSync(join(root, bpmn), 'utf8')
    if (!text.includes('bpmn:') && !text.includes('definitions'))
      throw new Error(`${bpmn} not BPMN-like`)
    ok(bpmn)
  }
}
catch (e) {
  fail('fixtures', e)
}

console.log('[2] embed export surface (static)')
try {
  const embed = readFileSync(join(root, 'app/src/embed/index.js'), 'utf8')
  const required = [
    'ForgeFormDesigner',
    'ForgeFlowDesigner',
    'createDesignerRegistry',
    'createFormDesigner',
    'createFlowDesigner',
    'CanvasField',
    'FormCanvas',
    'FlowCanvas',
    'useCanvasViewport',
    'formRuntimeKey',
    'flowRuntimeKey',
  ]
  for (const name of required) {
    if (!embed.includes(name))
      throw new Error(`embed missing export mention: ${name}`)
  }
  ok(`required symbols present (${required.length})`)
}
catch (e) {
  fail('embed exports', e)
}

console.log('[3] playback frames')
try {
  const modPath = join(root, 'packages/flow-plugins/src/playback/buildDemoFrames.js')
  const mod = await import(pathToFileURL(modPath).href)
  const model = {
    nodes: [
      { id: 'S', nodeType: 'start' },
      { id: 'A', nodeType: 'approver' },
      { id: 'E', nodeType: 'end' },
    ],
    edges: [
      { id: 'e1', source: 'S', target: 'A' },
      { id: 'e2', source: 'A', target: 'E' },
    ],
  }
  const half = mod.buildDemoPlayback(model)
  if (half.executedNodeIds?.includes('E'))
    throw new Error('half should exclude end')
  const full = mod.buildDemoPlayback(model, { full: true })
  if (!full.executedNodeIds?.includes('E'))
    throw new Error('full should include end')
  ok(`ActionType keys: ${Object.keys(mod.ActionType).join(',')}`)
  ok(`half frames=${half.frames?.length || 0} full frames=${full.frames?.length || 0}`)
}
catch (e) {
  fail('playback', e)
}

console.log('[4] contract catalogs loadable')
try {
  const fields = readJson('contract/form-field-props.json')
  const nodes = readJson('contract/flow-node-props.json')
  if (!fields.components?.length)
    throw new Error('form-field-props empty')
  if (!nodes.nodes?.length)
    throw new Error('flow-node-props empty')
  ok(`fields=${fields.components.length} nodeTypes=${nodes.nodes.length}`)
}
catch (e) {
  fail('contracts', e)
}

if (failed) {
  console.error(`\nembed-smoke FAILED (${failed})`)
  process.exit(1)
}
console.log('\nembed-smoke OK')
