/**
 * 设计器预览态：公式默认值 / 公式控件始终重算（复刻自洽版）
 */
import {
  evaluateFormula,
  type FormFieldNode,
  type FormulaContext,
} from '../core/index'

const LAYOUT_TYPES = new Set(['column', 'tabs', 'groupTitle', 'description'])

export function isPreviewLayoutType(type: string): boolean {
  return LAYOUT_TYPES.has(type)
}

function emptyValueForType(type: string): unknown {
  switch (type) {
    case 'number':
      return null
    case 'switch':
      return false
    case 'checkbox':
    case 'fileUpload':
    case 'imageUpload':
    case 'subTable':
      return []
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

function defaultValueOf(node: FormFieldNode): unknown {
  const raw = node.props?.defaultValue
  if (raw === undefined || raw === '') return emptyValueForType(node.type)
  if (node.type === 'number') {
    if (raw == null || raw === '') return null
    const n = typeof raw === 'number' ? raw : Number(raw)
    return Number.isFinite(n) ? n : null
  }
  return raw
}

function isFormulaDefault(node: FormFieldNode): boolean {
  return String(node.props?.defaultValueMode ?? '') === 'formula'
}

export function buildPreviewFormulaContext(
  values: Record<string, unknown>,
): FormulaContext {
  const subTables: Record<string, Record<string, unknown>[]> = {}
  for (const [k, v] of Object.entries(values)) {
    if (
      Array.isArray(v) &&
      v.every((row) => row && typeof row === 'object' && !Array.isArray(row))
    ) {
      subTables[k] = v as Record<string, unknown>[]
    }
  }
  return { values, subTables }
}

/**
 * 合并预览填报值与字段默认值。
 * 公式默认值 / 公式控件 / 汇总 始终按当前 values 重算，忽略 previewValues。
 */
export function collectPreviewValues(
  fields: FormFieldNode[],
  previewValues: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  const formulaDefaultNodes: FormFieldNode[] = []
  const formulaExprNodes: FormFieldNode[] = []

  function walk(nodes: FormFieldNode[]) {
    for (const node of nodes) {
      if (node.type === 'subTable') {
        out[node.code] =
          node.code in previewValues
            ? previewValues[node.code]
            : defaultValueOf(node)
        continue
      }
      if (node.children?.length) walk(node.children)
      if (isPreviewLayoutType(node.type)) continue

      if (node.type === 'formula' || node.type === 'summary') {
        formulaExprNodes.push(node)
        out[node.code] = emptyValueForType(node.type)
        continue
      }

      if (isFormulaDefault(node)) {
        formulaDefaultNodes.push(node)
        out[node.code] = emptyValueForType(node.type)
        continue
      }

      if (node.code in previewValues) {
        out[node.code] = previewValues[node.code]
        continue
      }
      out[node.code] = defaultValueOf(node)
    }
  }
  walk(fields)

  const ctx = buildPreviewFormulaContext(out)
  for (const node of formulaDefaultNodes) {
    const expr = String(node.props?.defaultFormula ?? '').trim()
    if (!expr) continue
    const v = evaluateFormula(expr, ctx)
    if (v == null) continue
    if (node.type === 'number') {
      const n = typeof v === 'number' ? v : Number(v)
      out[node.code] = Number.isFinite(n) ? n : emptyValueForType(node.type)
    } else {
      out[node.code] = v
    }
  }

  for (const node of formulaExprNodes) {
    const expr = String(node.props?.expression ?? '').trim()
    if (!expr) continue
    const v = evaluateFormula(expr, buildPreviewFormulaContext(out))
    if (v != null) out[node.code] = v
  }

  return out
}
