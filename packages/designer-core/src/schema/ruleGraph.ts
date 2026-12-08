/**
 * 规则依赖图：变更字段 → 脏传播，避免每次全表蛮力重算。
 * 语义仍遵守 evaluateRules 的数组顺序。
 */
import type { FormRule, FormSchema, SimpleExpr } from './types'
import { evaluateRules, type RuleEvalResult } from './evaluateRules'

const FIELD_REF_RE = /\{([^{}]+)\}/g

/** 从公式字符串提取 {code} 引用 */
export function extractFormulaFieldRefs(expression: string): string[] {
  const out = new Set<string>()
  FIELD_REF_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = FIELD_REF_RE.exec(expression))) {
    const raw = String(m[1] || '').trim()
    if (raw) out.add(raw)
  }
  return [...out]
}

function whenDeps(when: SimpleExpr): string[] {
  if (when.operator === 'formula') {
    return extractFormulaFieldRefs(when.expression || '')
  }
  return when.field ? [when.field] : []
}

function ruleWriteCodes(rule: FormRule): string[] {
  if (rule.kind === 'visibility') return []
  if (
    rule.action === 'set' ||
    rule.action === 'copy' ||
    rule.action === 'setFormula'
  ) {
    return [rule.target]
  }
  return []
}

function ruleExtraReadCodes(rule: FormRule): string[] {
  if (rule.kind !== 'linkage') return []
  if (rule.action === 'copy' && typeof rule.value === 'string') {
    return [rule.value]
  }
  if (rule.action === 'setFormula' && typeof rule.value === 'string') {
    return extractFormulaFieldRefs(rule.value)
  }
  return []
}

export type CompiledRuleGraph = {
  /** 字段 code → 依赖该字段的规则下标 */
  fieldToRuleIndexes: Map<string, number[]>
  /** 规则下标 → 读依赖字段 */
  ruleReadDeps: string[][]
  /** 规则下标 → 写字段（set/copy/setFormula） */
  ruleWriteDeps: string[][]
  ruleCount: number
}

/** schema 加载时 compile once */
export function compileRuleGraph(
  schema: Pick<FormSchema, 'rules'>,
): CompiledRuleGraph {
  const rules = schema.rules ?? []
  const fieldToRuleIndexes = new Map<string, number[]>()
  const ruleReadDeps: string[][] = []
  const ruleWriteDeps: string[][] = []

  const add = (field: string, index: number) => {
    const list = fieldToRuleIndexes.get(field)
    if (list) list.push(index)
    else fieldToRuleIndexes.set(field, [index])
  }

  rules.forEach((rule, index) => {
    const reads = [
      ...new Set([...whenDeps(rule.when), ...ruleExtraReadCodes(rule)]),
    ]
    const writes = ruleWriteCodes(rule)
    ruleReadDeps[index] = reads
    ruleWriteDeps[index] = writes
    for (const f of reads) add(f, index)
  })

  return {
    fieldToRuleIndexes,
    ruleReadDeps,
    ruleWriteDeps,
    ruleCount: rules.length,
  }
}

/**
 * 从变更字段出发收集需要重算的规则下标（含 set 链式传播）。
 * 返回按原 rules 下标升序排列的脏规则集。
 */
export function collectDirtyRuleIndexes(
  graph: CompiledRuleGraph,
  changedCodes: Iterable<string>,
): number[] {
  const dirty = new Set<number>()
  const queue: string[] = [...changedCodes]
  const seenFields = new Set<string>()

  while (queue.length) {
    const code = queue.shift()!
    if (seenFields.has(code)) continue
    seenFields.add(code)
    const indexes = graph.fieldToRuleIndexes.get(code) || []
    for (const idx of indexes) {
      if (dirty.has(idx)) continue
      dirty.add(idx)
      for (const w of graph.ruleWriteDeps[idx] || []) {
        if (!seenFields.has(w)) queue.push(w)
      }
    }
  }

  return [...dirty].sort((a, b) => a - b)
}

/**
 * 增量求值：
 * - 收集脏规则
 * - 始终并入全部 visibility（保证 hidden 完整）
 * - 脏覆盖率过高或规则很少时退回全量
 */
export function evaluateRulesIncremental(
  schema: Pick<FormSchema, 'rules'>,
  values: Record<string, unknown>,
  changedCodes: Iterable<string>,
  graph?: CompiledRuleGraph,
): RuleEvalResult {
  const rules = schema.rules ?? []
  if (!rules.length) {
    return { hidden: {}, valuesPatch: {} }
  }

  const changed = [...changedCodes]
  if (!changed.length) {
    return evaluateRules(schema, values)
  }

  const g = graph ?? compileRuleGraph(schema)
  const dirty = new Set(collectDirtyRuleIndexes(g, changed))
  rules.forEach((rule, index) => {
    if (rule.kind === 'visibility') dirty.add(index)
  })

  if (dirty.size >= Math.ceil(rules.length * 0.8) || rules.length <= 8) {
    return evaluateRules(schema, values)
  }

  return evaluateRules(schema, values, {
    ruleIndexes: [...dirty].sort((a, b) => a - b),
  })
}
