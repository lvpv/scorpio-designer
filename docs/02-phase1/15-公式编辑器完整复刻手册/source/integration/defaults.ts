/**
 * 从 schema 字段树收集默认值（props.defaultValue + defaultFormula + expression）。
 * 公式默认值、公式控件、汇总始终按当前 values 重算。
 */
import {
  evaluateFormula,
  type FormFieldNode,
  type FormSchema,
  type FormulaContext,
} from '../core/index'

function walkStatic(nodes: FormFieldNode[], out: Record<string, unknown>) {
  for (const n of nodes) {
    if (n.type === 'subTable') {
      out[n.code] =
        n.props && 'defaultValue' in n.props && Array.isArray(n.props.defaultValue)
          ? n.props.defaultValue
          : []
      continue
    }
    if (n.type !== 'column' && n.type !== 'tabs') {
      if (String(n.props?.defaultValueMode ?? '') === 'formula') {
        /* 第二遍求值 */
      } else if (n.props && 'defaultValue' in n.props) {
        out[n.code] = n.props.defaultValue
      }
    }
    if (n.children?.length) walkStatic(n.children, out)
  }
}

function walkFormula(nodes: FormFieldNode[], out: Record<string, unknown>) {
  const ctx: FormulaContext = { values: out, subTables: {} }
  for (const [k, v] of Object.entries(out)) {
    if (
      Array.isArray(v) &&
      v.every((row) => row && typeof row === 'object' && !Array.isArray(row))
    ) {
      ctx.subTables![k] = v as Record<string, unknown>[]
    }
  }
  for (const n of nodes) {
    if (n.type === 'subTable') continue
    if (n.children?.length) walkFormula(n.children, out)
    if (n.type === 'column' || n.type === 'tabs') continue
    if (String(n.props?.defaultValueMode ?? '') !== 'formula') continue
    const expr = String(n.props?.defaultFormula ?? '').trim()
    if (!expr) continue
    const v = evaluateFormula(expr, ctx)
    if (v != null) out[n.code] = v
  }
}

function walkExpression(nodes: FormFieldNode[], out: Record<string, unknown>) {
  const ctx: FormulaContext = { values: out, subTables: {} }
  for (const [k, v] of Object.entries(out)) {
    if (
      Array.isArray(v) &&
      v.every((row) => row && typeof row === 'object' && !Array.isArray(row))
    ) {
      ctx.subTables![k] = v as Record<string, unknown>[]
    }
  }
  for (const n of nodes) {
    if (n.type === 'subTable') continue
    if (n.children?.length) walkExpression(n.children, out)
    if (n.type !== 'formula' && n.type !== 'summary') continue
    const expr = String(n.props?.expression ?? '').trim()
    if (!expr) continue
    const v = evaluateFormula(expr, ctx)
    if (v != null) out[n.code] = v
  }
}

export function collectDefaultValues(schema: FormSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  walkStatic(schema.fields, out)
  walkFormula(schema.fields, out)
  walkExpression(schema.fields, out)
  return out
}

/**
 * 在已有 values 上重算「默认值公式」和公式/汇总表达式（依赖变更时调用）。
 * 不覆盖用户手改过的非公式字段；公式类字段始终按表达式刷新。
 */
export function recomputeFormulaDefaults(
  schema: FormSchema,
  values: Record<string, unknown>,
): Record<string, unknown> {
  const out = { ...values }
  walkFormula(schema.fields, out)
  walkExpression(schema.fields, out)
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

export function isLayoutType(type: string): boolean {
  return type === 'column' || type === 'tabs'
}
