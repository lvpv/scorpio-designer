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

const LAYOUT = new Set(['column', 'tabs', 'groupTitle', 'description'])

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

function applyFormulaDefaults(nodes: FormFieldNode[], out: Record<string, unknown>) {
  const ctx = buildCtx(out)
  for (const n of nodes) {
    if (n.type === 'subTable') continue
    if (n.children?.length) applyFormulaDefaults(n.children, out)
    if (LAYOUT.has(n.type)) continue
    if (String(n.props?.defaultValueMode ?? '') !== 'formula') continue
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

export function collectDefaultValues(schema: FormSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  walkStatic(schema.fields, out)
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

export function isLayoutType(type: string): boolean {
  return type === 'column' || type === 'tabs' || type === 'groupTitle'
}
