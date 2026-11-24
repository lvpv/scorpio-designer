/**
 * 公式 / 汇总求值骨架（一期最小集）
 * - 支持 {field} 占位、四则运算、SUM/AVG/COUNT/MIN/MAX
 * - 子表列汇总：aggregateColumn（增量友好：可对单值列表求值）
 * - 不含可视化编辑器；表达式以字符串进 schema.props.expression
 */

export type AggregateKind = 'none' | 'sum' | 'avg' | 'count' | 'min' | 'max'

export function toFiniteNumber(raw: unknown): number | null {
  if (raw == null || raw === '') return null
  if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null
  const n = Number(String(raw).replace(/,/g, '').trim())
  return Number.isFinite(n) ? n : null
}

/** 列值列表聚合；kind=none → null */
export function aggregateColumn(
  values: unknown[],
  kind: AggregateKind,
): number | null {
  if (kind === 'none') return null
  if (kind === 'count') {
    return values.filter((v) => v != null && v !== '').length
  }
  const nums = values
    .map(toFiniteNumber)
    .filter((n): n is number => n != null)
  if (!nums.length) return kind === 'sum' ? 0 : null
  if (kind === 'sum') return nums.reduce((a, b) => a + b, 0)
  if (kind === 'avg') return nums.reduce((a, b) => a + b, 0) / nums.length
  if (kind === 'min') return Math.min(...nums)
  if (kind === 'max') return Math.max(...nums)
  return null
}

export type FormulaContext = {
  /** 主表字段值 */
  values: Record<string, unknown>
  /**
   * 子表行：code → 行对象数组
   * SUM({sub.amount}) / SUM({Dxxx.Fyyy}) 取列
   */
  subTables?: Record<string, Record<string, unknown>[]>
}

const AGG_FN = /^(SUM|AVG|COUNT|MIN|MAX)\s*\(\s*\{([^}]+)\}\s*\)$/i
const REF = /\{([^}]+)\}/g

function resolveRef(path: string, ctx: FormulaContext): unknown {
  const key = path.trim()
  if (!key) return undefined
  if (key.includes('.')) {
    const [table, col] = key.split('.', 2)
    const rows = ctx.subTables?.[table] ?? []
    return rows.map((r) => r?.[col])
  }
  return ctx.values[key]
}

function evalAgg(fn: string, path: string, ctx: FormulaContext): number | null {
  const kind = fn.toLowerCase() as AggregateKind
  const resolved = resolveRef(path, ctx)
  const list = Array.isArray(resolved) ? resolved : [resolved]
  return aggregateColumn(list, kind)
}

/**
 * 求值公式。
 * - `SUM({amount})` / `AVG({sub.qty})`
 * - `{a}+{b}*2`（仅数字字面量与已解析引用）
 */
export function evaluateFormula(
  expression: string,
  ctx: FormulaContext,
): number | string | null {
  const expr = String(expression ?? '').trim()
  if (!expr) return null

  const agg = AGG_FN.exec(expr)
  if (agg) return evalAgg(agg[1], agg[2], ctx)

  // 替换 {ref} → 数字或 0；数组取 sum
  let replaced = expr
  const refs = [...expr.matchAll(REF)]
  for (const m of refs) {
    const raw = resolveRef(m[1], ctx)
    let n: number | null
    if (Array.isArray(raw)) n = aggregateColumn(raw, 'sum')
    else n = toFiniteNumber(raw)
    replaced = replaced.split(m[0]).join(String(n ?? 0))
  }

  if (!/^[\d+\-*/().\s]+$/.test(replaced)) return null
  try {
    // eslint-disable-next-line no-new-func
    const v = Function(`"use strict"; return (${replaced})`)() as unknown
    if (typeof v === 'number' && Number.isFinite(v)) return v
    return v == null ? null : String(v)
  } catch {
    return null
  }
}

export function normalizeAggregateKind(raw: unknown): AggregateKind {
  const s = String(raw ?? 'none').toLowerCase()
  if (
    s === 'sum' ||
    s === 'avg' ||
    s === 'count' ||
    s === 'min' ||
    s === 'max'
  ) {
    return s
  }
  return 'none'
}
