#!/usr/bin/env node
/**
 * 契约 JSON ⊂ 类型护栏（docs/17 R2-4）
 * - form-field-props.json 的 type 集合 vs fixtures 使用的 componentKey
 * - flow-node-props.json 的 nodeType vs fixtures / FlowNodeType 字面量
 * - FormSchema / FlowModel 必填键存在于 fixtures
 *
 * 用法：node scripts/check-contract-types.mjs
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
let failed = 0

function readJson(rel) {
  return JSON.parse(readFileSync(join(root, rel), 'utf8'))
}

function fail(msg) {
  failed += 1
  console.error(`  ✗ ${msg}`)
}

function ok(msg) {
  console.log(`  ✓ ${msg}`)
}

function walkFields(list, visit) {
  for (const item of list || []) {
    visit(item)
    if (item.children?.length)
      walkFields(item.children, visit)
  }
}

console.log('[form] contract types vs fixture componentKeys')
const fieldContract = readJson('contract/form-field-props.json')
const fieldTypes = new Set()
for (const c of fieldContract.components || []) {
  if (!c.type)
    fail('component missing type')
  else
    fieldTypes.add(c.type)
  for (const alias of c.aliases || [])
    fieldTypes.add(alias)
}
ok(`contract field types/aliases: ${fieldTypes.size}`)

const leave = readJson('fixtures/form-leave.schema.json')
const usedKeys = new Set()
walkFields(leave.components, (f) => {
  if (f.componentKey)
    usedKeys.add(f.componentKey)
})
for (const key of usedKeys) {
  if (!fieldTypes.has(key))
    fail(`fixture componentKey not in contract: ${key}`)
}
ok(`fixture keys covered: ${[...usedKeys].join(', ') || '(none)'}`)

const formRequired = ['formName', 'components', 'layout']
for (const key of formRequired) {
  if (!(key in leave))
    fail(`form fixture missing FormSchema key: ${key}`)
}
ok(`FormSchema required keys present`)

console.log('[flow] contract nodeTypes vs fixture')
const flowContract = readJson('contract/flow-node-props.json')
const nodeTypes = new Set((flowContract.nodes || []).map(n => n.nodeType).filter(Boolean))
ok(`contract nodeTypes: ${nodeTypes.size}`)

const branch = readJson('fixtures/flow-branch.model.json')
const usedNodeTypes = new Set((branch.nodes || []).map(n => n.nodeType).filter(Boolean))
for (const t of usedNodeTypes) {
  if (!nodeTypes.has(t))
    fail(`fixture nodeType not in contract: ${t}`)
}
ok(`fixture nodeTypes: ${[...usedNodeTypes].join(', ')}`)

for (const required of ['fillSheet', 'join']) {
  if (!nodeTypes.has(required))
    fail(`contract missing designer nodeType: ${required}`)
}
ok('fillSheet / join present in contract')

const flowRequired = ['nodes', 'edges']
for (const key of flowRequired) {
  if (!(key in branch))
    fail(`flow fixture missing FlowModel key: ${key}`)
}
ok('FlowModel required keys present')

console.log('[schema packages] source files exist')
for (const rel of [
  'packages/form-schema/src/index.ts',
  'packages/flow-schema/src/index.ts',
  'packages/designer-core/src/index.ts',
  'packages/flow-geometry/src/index.ts',
]) {
  if (!existsSync(join(root, rel)))
    fail(`missing ${rel}`)
  else
    ok(rel)
}

// FlowNodeType 字面量覆盖 contract 中可发布节点（允许 string 扩展）
const flowSchemaSrc = readFileSync(join(root, 'packages/flow-schema/src/index.ts'), 'utf8')
const knownLiterals = ['start', 'end', 'fillSheet', 'approver', 'join', 'carbonCopy', 'subProcess']
for (const t of knownLiterals) {
  if (!flowSchemaSrc.includes(`'${t}'`))
    fail(`flow-schema missing FlowNodeType literal: ${t}`)
}
ok(`FlowNodeType literals present (${knownLiterals.length})`)

if (failed) {
  console.error(`\ncheck-contract-types FAILED (${failed})`)
  process.exit(1)
}
console.log('\ncheck-contract-types OK')
