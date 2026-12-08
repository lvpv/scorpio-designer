/**
 * 一期联动/显隐求值（纯函数）
 *
 * 设计器预览与渲染器运行都调用同一实现，避免两套规则语义。
 * 不读 DOM、不依赖 Vue；输入 schema.rules + 当前 values，输出隐藏态与 set 补丁。
 *
 * 语义：`rules` 数组下标即执行顺序；同轮内用工作副本，前一条 `set` 立刻对后续 `when` 可见。
 */
import type { FormRule, FormSchema, SimpleExpr } from './types'
import { evaluateConditionFormula, evaluateFormula } from './formula'

export interface RuleEvalResult {
  /** 控件 code → 是否隐藏（未出现的 code 视为可见） */
  hidden: Record<string, boolean>
  /** linkage action=set 命中后要写入的值补丁（相对入参 values 的最终差异） */
  valuesPatch: Record<string, unknown>
}

/**
 * 从填报值里读取条件字段的当前值。
 *
 * @param values - 当前表单填报值，键为控件 code
 * @param field - 条件里的字段 code
 * @returns 对应字段的值；不存在则为 `undefined`
 */
function readValue(values: Record<string, unknown>, field: string): unknown {
  return values[field]
}

/**
 * 判断值是否「空」：`null` / `undefined` / 空串 / 空数组。
 *
 * @param value - 任意填报值
 * @returns 是否视为 empty
 */
function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.length === 0
  if (Array.isArray(value)) return value.length === 0
  return false
}

/**
 * 计算单个简单条件是否成立（eq / neq / empty）。
 *
 * @param expr - 简单条件表达式
 * @param values - 当前填报值映射（求值时传入工作副本）
 * @returns 条件是否为真
 */
export function evalSimpleExpr(
  expr: SimpleExpr,
  values: Record<string, unknown>,
): boolean {
  if (expr.operator === 'formula') {
    return evaluateConditionFormula(expr.expression, { values })
  }
  const current = readValue(values, expr.field)
  if (expr.operator === 'empty') return isEmpty(current)
  if (expr.operator === 'eq') return Object.is(current, expr.value)
  if (expr.operator === 'neq') return !Object.is(current, expr.value)
  return false
}

/**
 * 按规则列表求值。
 * - visibility + eq/neq/empty：when 为真 → 目标可见；否则隐藏
 * - visibility + formula：氚云隐藏条件，when 为真 → 目标隐藏
 * - linkage：when 为真时执行 show / hide / set
 * - 顺序：`rules` 数组下标即执行顺序；同 target 后写覆盖先写
 * - 链式：`set` 立刻写入工作副本，后续 rule 的 `when` 可读到本轮已 set 的值
 *
 * @param schema - 至少包含 `rules` 的 schema 片段
 * @param values - 当前填报值，键为控件 code（不会被就地修改）
 * @param options.ruleIndexes - 仅执行这些下标的规则（须仍按升序）；用于脏传播
 * @returns `hidden` 隐藏态；`valuesPatch` 为相对入参的最终 set 补丁
 */
export function evaluateRules(
  schema: Pick<FormSchema, 'rules'>,
  values: Record<string, unknown>,
  options?: { ruleIndexes?: number[] },
): RuleEvalResult {
  const hidden: Record<string, boolean> = {}
  const workingValues: Record<string, unknown> = { ...values }
  const rules = schema.rules ?? []
  const indexes =
    options?.ruleIndexes ?? rules.map((_, index) => index)

  for (const index of indexes) {
    const rule = rules[index]
    if (!rule) continue
    applyRule(rule, workingValues, hidden)
  }

  const valuesPatch: Record<string, unknown> = {}
  for (const [code, next] of Object.entries(workingValues)) {
    if (!Object.is(values[code], next)) {
      valuesPatch[code] = next
    }
  }

  return { hidden, valuesPatch }
}

/**
 * 将单条规则作用到工作副本与隐藏表上。
 *
 * @param rule - 一条 visibility 或 linkage 规则
 * @param workingValues - 本轮工作副本（set 会就地写入）
 * @param hidden - 累计隐藏表（会被修改）
 */
function applyRule(
  rule: FormRule,
  workingValues: Record<string, unknown>,
  hidden: Record<string, boolean>,
): void {
  const matched = evalSimpleExpr(rule.when, workingValues)

  if (rule.kind === 'visibility') {
    // 公式 = 氚云「隐藏条件」：成立则隐藏；简单 eq/neq/empty 仍是「成立则显示」
    hidden[rule.target] =
      rule.when.operator === 'formula' ? matched : !matched
    return
  }

  // linkage：条件不成立则不改状态
  if (!matched) return

  if (rule.action === 'show') {
    hidden[rule.target] = false
  } else if (rule.action === 'hide') {
    hidden[rule.target] = true
  } else if (rule.action === 'set') {
    workingValues[rule.target] = rule.value
  } else if (rule.action === 'copy') {
    const source = typeof rule.value === 'string' ? rule.value : ''
    if (source) workingValues[rule.target] = workingValues[source]
  } else if (rule.action === 'setFormula') {
    const expr = typeof rule.value === 'string' ? rule.value : ''
    if (expr) {
      workingValues[rule.target] = evaluateFormula(expr, {
        values: workingValues,
      })
    }
  }
}
