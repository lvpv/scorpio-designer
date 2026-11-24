/**
 * 设计器预览态校验（与 form-renderer 一期规则对齐，避免互相依赖）
 */
import type { FieldPlugin, FormFieldNode, PluginRegistry } from '@scorpio/core'

export type PreviewFieldErrors = Record<string, string>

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

/** 合并预览填报值与字段默认值；子表列为行内键，不提升到主表 values */
export function collectPreviewValues(
  fields: FormFieldNode[],
  previewValues: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {}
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
      out[node.code] =
        node.code in previewValues
          ? previewValues[node.code]
          : defaultValueOf(node)
    }
  }
  walk(fields)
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
