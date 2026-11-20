/**
 * 一期字段校验：required + props.pattern（字符串正则）。
 * 隐藏字段不参与校验。
 */
import type { FieldPlugin, FormFieldNode } from '@scorpio/core'
import { isLayoutType } from './defaults'

export type FieldErrors = Record<string, string>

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

      const value = options.values[node.code]
      const required = Boolean(node.props?.required)
      if (required && isEmptyValue(value)) {
        errors[node.code] = `${node.label || node.code} 为必填项`
        continue
      }

      const pattern = node.props?.pattern
      if (typeof pattern === 'string' && pattern && value != null && value !== '') {
        try {
          const re = new RegExp(pattern)
          if (!re.test(String(value))) {
            errors[node.code] = `${node.label || node.code} 格式不正确`
            continue
          }
        } catch {
          // 非法正则忽略，避免拖垮渲染
        }
      }

      const plugin = options.getPlugin(node.type)
      if (plugin?.validate) {
        const msg = plugin.validate(value, node, options.values)
        if (msg) errors[node.code] = msg
      }
    }
  }

  walk(options.fields)
  return errors
}

function isEmptyValue(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string') return value.trim() === ''
  if (Array.isArray(value)) return value.length === 0
  return false
}
