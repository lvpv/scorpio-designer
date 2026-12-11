/**
 * 从 schema 字段树收集默认值（props.defaultValue + defaultFormula + expression）。
 * 与设计器 previewValidate.collectPreviewValues 行为对齐：
 * - 公式默认值 / 公式控件 / 汇总 始终按当前 values 重算
 */
import {
  evaluateFormula,
  type FormFieldNode,
  type FormSchema,
  type FormulaContext,
} from '@scorpio/designer-core'

/** groupTitle / description 无 children slot，不当布局容器递归 */
const LAYOUT = new Set(['column', 'tabs'])

function emptyValueForType(type: string): unknown {
  switch (type) {
    case 'number':
      return null
    case 'rate':
      return 0
    case 'switch':
      return false
    case 'checkbox':
    case 'fileUpload':
    case 'imageUpload':
    case 'subTable':
    case 'userMulti':
    case 'deptMulti':
      return []
    case 'userSelect':
    case 'deptSelect':
      return null
    case 'dateRange':
      return null
    case 'address':
      return { province: '', city: '', district: '', detail: '' }
    case 'location':
      return null
    default:
      return ''
  }
}

function buildCtx(out: Record<string, unknown>): FormulaContext {
  const subTables: Record<string, Record<string, unknown>[]> = {}
  for (const [k, v] of Object.entries(out)) {
    if (
      Array.isArray(v) &&
      v.every((row) => row && typeof row === 'object' && !Array.isArray(row))
    ) {
      subTables[k] = v as Record<string, unknown>[]
    }
  }
  return { values: out, subTables }
}

function walkStatic(nodes: FormFieldNode[], out: Record<string, unknown>) {
  for (const n of nodes) {
    if (n.type === 'subTable') {
      out[n.code] =
        n.props && 'defaultValue' in n.props && Array.isArray(n.props.defaultValue)
          ? n.props.defaultValue
          : []
      continue
    }
    if (n.children?.length) walkStatic(n.children, out)
    if (LAYOUT.has(n.type)) continue

    if (n.type === 'formula' || n.type === 'summary') {
      out[n.code] = emptyValueForType(n.type)
      continue
    }
    if (String(n.props?.defaultValueMode ?? '') === 'formula') {
      out[n.code] = emptyValueForType(n.type)
      continue
    }
    if (n.props && 'defaultValue' in n.props) {
      out[n.code] = n.props.defaultValue
    }
  }
}

/**
 * 日期范围默认值：开始/结束各一条公式 → [start, end]
 * 支持互引，如结束 = ADDDAY({本字段.start}, 7)；两遍求值消依赖。
 */
function applyDateRangeFormulaDefault(
  n: FormFieldNode,
  ctx: FormulaContext,
  out: Record<string, unknown>,
) {
  const startExpr = String(n.props?.defaultFormula ?? '').trim()
  const endExpr = String(n.props?.defaultFormulaEnd ?? '').trim()
  if (!startExpr && !endExpr) return

  const evalPair = (base: FormulaContext): [string, string] => {
    const cur: [string, string] = Array.isArray(out[n.code])
      ? [
          String((out[n.code] as unknown[])[0] ?? ''),
          String((out[n.code] as unknown[])[1] ?? ''),
        ]
      : ['', '']
    if (startExpr) {
      const a = evaluateFormula(startExpr, {
        ...base,
        values: { ...base.values, [n.code]: cur },
      })
      if (a != null) cur[0] = String(a)
    }
    if (endExpr) {
      const b = evaluateFormula(endExpr, {
        ...base,
        values: { ...base.values, [n.code]: cur },
      })
      if (b != null) cur[1] = String(b)
    }
    // 开始依赖结束时再算一遍开始
    if (startExpr) {
      const a2 = evaluateFormula(startExpr, {
        ...base,
        values: { ...base.values, [n.code]: cur },
      })
      if (a2 != null) cur[0] = String(a2)
    }
    return cur
  }

  let pair = evalPair(ctx)
  out[n.code] = pair
  pair = evalPair(buildCtx(out))
  if (pair[0] || pair[1]) out[n.code] = pair
}

function applyFormulaDefaults(nodes: FormFieldNode[], out: Record<string, unknown>) {
  const ctx = buildCtx(out)
  for (const n of nodes) {
    if (n.type === 'subTable') continue
    if (n.children?.length) applyFormulaDefaults(n.children, out)
    if (LAYOUT.has(n.type)) continue
    if (String(n.props?.defaultValueMode ?? '') !== 'formula') continue
    if (n.type === 'dateRange') {
      applyDateRangeFormulaDefault(n, ctx, out)
      continue
    }
    const expr = String(n.props?.defaultFormula ?? '').trim()
    if (!expr) continue
    const v = evaluateFormula(expr, ctx)
    if (v == null) continue
    if (n.type === 'number') {
      const num = typeof v === 'number' ? v : Number(v)
      out[n.code] = Number.isFinite(num) ? num : emptyValueForType(n.type)
    } else {
      out[n.code] = v
    }
  }
}

function applyExpressions(nodes: FormFieldNode[], out: Record<string, unknown>) {
  for (const n of nodes) {
    if (n.type === 'subTable') continue
    if (n.children?.length) applyExpressions(n.children, out)
    if (n.type !== 'formula' && n.type !== 'summary') continue
    const expr = String(n.props?.expression ?? '').trim()
    if (!expr) continue
    const v = evaluateFormula(expr, buildCtx(out))
    if (v != null) out[n.code] = v
  }
}

function todayYmd(now = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** props.defaultToday：空值时写入今天（公式模式跳过） */
function applyDefaultToday(nodes: FormFieldNode[], out: Record<string, unknown>) {
  for (const n of nodes) {
    if (n.type === 'subTable') continue
    if (n.children?.length) applyDefaultToday(n.children, out)
    if (LAYOUT.has(n.type) || n.type !== 'date') continue
    if (!n.props?.defaultToday) continue
    if (String(n.props?.defaultValueMode ?? '') === 'formula') continue
    const picker = String(n.props?.picker ?? 'date')
    if (
      picker === 'week' ||
      picker === 'dates' ||
      picker === 'months' ||
      picker === 'years' ||
      picker === 'daterange' ||
      picker === 'datetimerange'
    ) {
      continue
    }
    const cur = out[n.code]
    if (cur != null && String(cur).trim() !== '') continue
    const today = todayYmd()
    if (picker === 'year') out[n.code] = today.slice(0, 4)
    else if (picker === 'month') out[n.code] = today.slice(0, 7)
    else if (picker === 'datetime') out[n.code] = `${today} 00:00:00`
    else if (picker === 'quarter') {
      const q = Math.floor(new Date().getMonth() / 3) + 1
      out[n.code] = `${today.slice(0, 4)}-Q${q}`
    } else out[n.code] = today
  }
}

export function collectDefaultValues(schema: FormSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  walkStatic(schema.fields, out)
  applyDefaultToday(schema.fields, out)
  applyFormulaDefaults(schema.fields, out)
  applyExpressions(schema.fields, out)
  return out
}

/**
 * 在已有 values 上重算「默认值公式」与公式/汇总表达式。
 * 公式类字段始终刷新；其余手改值保留。
 */
export function recomputeFormulaDefaults(
  schema: FormSchema,
  values: Record<string, unknown>,
): Record<string, unknown> {
  const out = { ...values }
  applyFormulaDefaults(schema.fields, out)
  applyExpressions(schema.fields, out)
  return out
}

export function flattenFields(nodes: FormFieldNode[]): FormFieldNode[] {
  const out: FormFieldNode[] = []
  for (const n of nodes) {
    out.push(n)
    if (n.children?.length) out.push(...flattenFields(n.children))
  }
  return out
}

/** 仅有具名 slot 递归子字段的布局容器（column / tabs） */
export function isLayoutType(type: string): boolean {
  return type === 'column' || type === 'tabs'
}
