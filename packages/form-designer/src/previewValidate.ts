/**
 * 设计器预览态校验（与 form-renderer 一期规则对齐，避免互相依赖）
 */
import {
  evaluateFormula,
  type FieldPlugin,
  type FormFieldNode,
  type FormulaContext,
  type PluginRegistry,
} from '@scorpio/designer-core'

export type PreviewFieldErrors = Record<string, string>

const LAYOUT_TYPES = new Set(['column', 'tabs', 'groupTitle', 'description'])

export function isPreviewLayoutType(type: string): boolean {
  return LAYOUT_TYPES.has(type)
}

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

/** 从已收集 values 构造公式上下文（含子表行） */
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
 * - 手改值优先（previewValues）
 * - **公式默认值 / 公式控件 / 汇总** 始终按当前 values 重算，忽略 previewValues
 *   （否则 SdFormula/控件回写会把结果钉死，依赖变更不再生效）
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

      /* 公式控件：占位，第二遍用 expression 求值 */
      if (node.type === 'formula' || node.type === 'summary') {
        formulaExprNodes.push(node)
        out[node.code] = emptyValueForType(node.type)
        continue
      }

      /* 默认值公式：始终重算，不吃 previewValues 回写 */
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

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/** 单字段校验（失焦 / 提交共用）；通过返回 null */
export function validatePreviewField(
  node: FormFieldNode,
  value: unknown,
  values: Record<string, unknown>,
  registry: PluginRegistry,
): string | null {
  if (isPreviewLayoutType(node.type)) return null

  const required = Boolean(node.props?.required)
  if (required && isEmptyValue(value)) {
    return '请完善必填信息'
  }

  const pattern = node.props?.pattern
  if (
    typeof pattern === 'string' &&
    pattern &&
    value != null &&
    value !== ''
  ) {
    try {
      const re = new RegExp(pattern)
      if (!re.test(String(value))) return '请完善必填信息'
    } catch {
      /* ignore bad pattern */
    }
  }

  const plugin = registry.get(node.type) as FieldPlugin | undefined
  if (plugin?.validate) {
    const msg = plugin.validate(value, node, values)
    if (msg) return msg
  }
  return null
}

export function findPreviewNode(
  fields: FormFieldNode[],
  code: string,
): FormFieldNode | null {
  for (const node of fields) {
    if (node.code === code) return node
    if (node.children?.length) {
      const hit = findPreviewNode(node.children, code)
      if (hit) return hit
    }
  }
  return null
}

export function validatePreviewFields(options: {
  fields: FormFieldNode[]
  values: Record<string, unknown>
  registry: PluginRegistry
}): PreviewFieldErrors {
  const errors: PreviewFieldErrors = {}

  function walk(nodes: FormFieldNode[]) {
    for (const node of nodes) {
      if (node.type === 'subTable') {
        const msg = validatePreviewField(
          node,
          options.values[node.code],
          options.values,
          options.registry,
        )
        if (msg) errors[node.code] = msg
        continue
      }
      if (node.children?.length) walk(node.children)
      if (isPreviewLayoutType(node.type)) continue
      const msg = validatePreviewField(
        node,
        options.values[node.code],
        options.values,
        options.registry,
      )
      if (msg) errors[node.code] = msg
    }
  }

  walk(options.fields)
  return errors
}
