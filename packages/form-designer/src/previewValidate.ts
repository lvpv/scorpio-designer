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

  /** props.defaultToday：空值时写入今天（公式默认值字段已进 formulaDefaultNodes，跳过） */
  function applyDefaultToday(nodes: FormFieldNode[]) {
    for (const node of nodes) {
      if (node.type === 'subTable') continue
      if (node.children?.length) applyDefaultToday(node.children)
      if (isPreviewLayoutType(node.type) || node.type !== 'date') continue
      if (!node.props?.defaultToday) continue
      if (isFormulaDefault(node)) continue
      if (node.code in previewValues) continue
      const picker = String(node.props?.picker ?? 'date')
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
      const cur = out[node.code]
      if (cur != null && String(cur).trim() !== '') continue
      const now = new Date()
      const y = now.getFullYear()
      const m = String(now.getMonth() + 1).padStart(2, '0')
      const d = String(now.getDate()).padStart(2, '0')
      const today = `${y}-${m}-${d}`
      if (picker === 'year') out[node.code] = today.slice(0, 4)
      else if (picker === 'month') out[node.code] = today.slice(0, 7)
      else if (picker === 'datetime') out[node.code] = `${today} 00:00:00`
      else if (picker === 'quarter') {
        const q = Math.floor(now.getMonth() / 3) + 1
        out[node.code] = `${today.slice(0, 4)}-Q${q}`
      } else out[node.code] = today
    }
  }
  applyDefaultToday(fields)

  const ctx = buildPreviewFormulaContext(out)
  for (const node of formulaDefaultNodes) {
    if (node.type === 'dateRange') {
      const startExpr = String(node.props?.defaultFormula ?? '').trim()
      const endExpr = String(node.props?.defaultFormulaEnd ?? '').trim()
      if (!startExpr && !endExpr) continue
      const evalPair = (base: typeof ctx): [string, string] => {
        const cur: [string, string] = Array.isArray(out[node.code])
          ? [
              String((out[node.code] as unknown[])[0] ?? ''),
              String((out[node.code] as unknown[])[1] ?? ''),
            ]
          : ['', '']
        if (startExpr) {
          const a = evaluateFormula(startExpr, {
            ...base,
            values: { ...base.values, [node.code]: cur },
          })
          if (a != null) cur[0] = String(a)
        }
        if (endExpr) {
          const b = evaluateFormula(endExpr, {
            ...base,
            values: { ...base.values, [node.code]: cur },
          })
          if (b != null) cur[1] = String(b)
        }
        if (startExpr) {
          const a2 = evaluateFormula(startExpr, {
            ...base,
            values: { ...base.values, [node.code]: cur },
          })
          if (a2 != null) cur[0] = String(a2)
        }
        return cur
      }
      let pair = evalPair(ctx)
      out[node.code] = pair
      pair = evalPair(buildPreviewFormulaContext(out))
      if (pair[0] || pair[1]) out[node.code] = pair
      continue
    }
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

function isEmptyValue(value: unknown, node?: FormFieldNode): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) {
    if (node?.type === 'dateRange') {
      return (
        value.length < 2 ||
        !String(value[0] ?? '').trim() ||
        !String(value[1] ?? '').trim()
      )
    }
    return (
      value.length === 0 ||
      value.every((x) => x == null || String(x).trim() === '')
    )
  }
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
  if (required && isEmptyValue(value, node)) {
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
