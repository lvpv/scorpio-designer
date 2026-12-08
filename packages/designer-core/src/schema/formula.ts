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
 * - `{a}+{b}*2`
 * - `IF(cond, a, b)` / 字符串字面量（预览默认值公式）
 * 异常返回 null，不抛垮渲染。
 */
export function evaluateFormula(
  expression: string,
  ctx: FormulaContext,
): number | string | null {
  const expr = String(expression ?? '').trim()
  if (!expr) return null

  try {
    const agg = AGG_FN.exec(expr)
    if (agg) return evalAgg(agg[1], agg[2], ctx)

    let replaced = expr
    const strs: string[] = []
    replaced = replaced.replace(/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'/g, (m) => {
      const i = strs.length
      strs.push(m)
      return `__S${i}__`
    })

    replaced = replaced.replace(REF, (_m, path: string) => {
      const raw = resolveRef(path, ctx)
      if (typeof raw === 'string') {
        const i = strs.length
        strs.push(JSON.stringify(raw))
        return `__S${i}__`
      }
      if (typeof raw === 'boolean') return raw ? 'true' : 'false'
      if (Array.isArray(raw)) {
        const n = aggregateColumn(raw, 'sum')
        return String(n ?? 0)
      }
      const n = toFiniteNumber(raw)
      return String(n ?? 0)
    })

    replaced = replaced
      .replace(/\bAND\s*\(/gi, '(function(){return [].every.call(arguments,Boolean)})(')
      .replace(/\bOR\s*\(/gi, '(function(){return [].some.call(arguments,Boolean)})(')
      .replace(/\bIF\s*\(/gi, '((c,a,b)=>c?a:b)(')
      .replace(/\bISNULL\s*\(/gi, '((v)=>v==null||v==="")(')
      .replace(/\bTRUE\b/gi, 'true')
      .replace(/\bFALSE\b/gi, 'false')
      .replace(/\bNULL\b/gi, 'null')

    /* 安全检查在还原字符串之前，避免中文/Unicode 字面量被误拒 */
    if (!/^[\w\s+\-*/%<>=!&|().,?:'"nulltruefalse]+$/i.test(replaced)) {
      return null
    }

    for (let i = 0; i < strs.length; i++) {
      replaced = replaced.split(`__S${i}__`).join(strs[i])
    }

    // eslint-disable-next-line no-new-func
    const v = Function(`"use strict"; return (${replaced})`)() as unknown
    if (typeof v === 'number' && Number.isFinite(v)) return v
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE'
    if (v == null) return null
    return String(v)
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

/**
 * 布尔条件公式（隐藏条件 / 联动 when）。
 * 支持比较运算、AND/OR/IF/ISNULL、{field} 引用。
 */
export function evaluateConditionFormula(
  expression: string,
  ctx: FormulaContext,
): boolean {
  const expr = String(expression ?? '').trim()
  if (!expr) return false

  // 快捷：纯 ISNULL({x})
  const isnull = /^ISNULL\s*\(\s*\{([^}]+)\}\s*\)$/i.exec(expr)
  if (isnull) {
    const v = resolveRef(isnull[1], ctx)
    return v == null || v === '' || (Array.isArray(v) && !v.length)
  }

  let replaced = expr
  // 字符串字面量暂用哨兵，避免被破坏
  const strs: string[] = []
  replaced = replaced.replace(/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'/g, (m) => {
    const i = strs.length
    strs.push(m)
    return `__S${i}__`
  })

  replaced = replaced.replace(REF, (_m, path: string) => {
    const raw = resolveRef(path, ctx)
    if (typeof raw === 'string') {
      const i = strs.length
      strs.push(JSON.stringify(raw))
      return `__S${i}__`
    }
    if (typeof raw === 'boolean') return raw ? 'true' : 'false'
    if (Array.isArray(raw)) {
      const n = aggregateColumn(raw, 'sum')
      return String(n ?? 0)
    }
    const n = toFiniteNumber(raw)
    return n == null ? 'null' : String(n)
  })

  // 逻辑函数 / 中缀 AND OR → JS（字符串仍是 __S#__ 哨兵）
  replaced = replaced
    .replace(/\bAND\s*\(/gi, '(function(){return [].every.call(arguments,Boolean)})(')
    .replace(/\bOR\s*\(/gi, '(function(){return [].some.call(arguments,Boolean)})(')
    .replace(/\bNOT\s*\(/gi, '!(!')
    .replace(/\bIF\s*\(/gi, '((c,a,b)=>c?a:b)(')
    .replace(/\bISNULL\s*\(/gi, '((v)=>v==null||v==="")(')
    .replace(/\bAND\b/gi, '&&')
    .replace(/\bOR\b/gi, '||')

  /*
   * 白名单须在还原字面量之前做：否则中文串 "你好" 会被误杀。
   * 氚云隐藏条件允许非 bool，最终 !! 转布尔。
   */
  if (!/^[\w\s+\-*/%<>=!&|().,?:'"nulltruefalse]+$/i.test(replaced)) {
    return false
  }

  for (let i = 0; i < strs.length; i++) {
    replaced = replaced.split(`__S${i}__`).join(strs[i])
  }

  try {
    // eslint-disable-next-line no-new-func
    const v = Function(`"use strict"; return !!(${replaced})`)() as unknown
    return Boolean(v)
  } catch {
    return false
  }
}
