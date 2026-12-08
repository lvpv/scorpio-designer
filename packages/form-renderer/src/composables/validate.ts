/**
 * 一期字段校验：required + props.pattern + plugin.validate（含 input format）。
 * 隐藏字段不参与校验。失焦与提交共用 validateOneField。
 */
import type { FieldPlugin, FormFieldNode } from '@scorpio/designer-core'
import { isLayoutType } from './defaults'

export type FieldErrors = Record<string, string>

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}

/** 单字段校验；通过返回 null */
export function validateOneField(options: {
  node: FormFieldNode
  value: unknown
  values: Record<string, unknown>
  getPlugin: (type: string) => FieldPlugin | undefined
}): string | null {
  const { node, value, values, getPlugin } = options
  if (isLayoutType(node.type)) return null

  if (Boolean(node.props?.required) && isEmptyValue(value)) {
    return '请完善必填信息'
  }

  const pattern = node.props?.pattern
  if (typeof pattern === 'string' && pattern && value != null && value !== '') {
    try {
      const re = new RegExp(pattern)
      if (!re.test(String(value))) return '请完善必填信息'
    } catch {
      /* ignore */
    }
  }

  const plugin = getPlugin(node.type)
  if (plugin?.validate) {
    const msg = plugin.validate(value, node, values)
    if (msg) return msg
  }
  return null
}

export function validateFields(options: {
  fields: FormFieldNode[]
  values: Record<string, unknown>
  hidden: Record<string, boolean>
  getPlugin: (type: string) => FieldPlugin | undefined
}): FieldErrors {
  const errors: FieldErrors = {}

  function walk(nodes: FormFieldNode[]) {
    for (const node of nodes) {
      if (node.children?.length) walk(node.children)
      if (isLayoutType(node.type)) continue
      if (options.hidden[node.code]) continue

      const msg = validateOneField({
        node,
        value: options.values[node.code],
        values: options.values,
        getPlugin: options.getPlugin,
      })
      if (msg) errors[node.code] = msg
    }
  }

  walk(options.fields)
  return errors
}
