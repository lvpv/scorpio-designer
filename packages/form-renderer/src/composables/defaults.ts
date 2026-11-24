/**
 * 从 schema 字段树收集默认值（props.defaultValue）。
 */
import type { FormFieldNode, FormSchema } from '@scorpio/core'

function walk(nodes: FormFieldNode[], out: Record<string, unknown>) {
  for (const n of nodes) {
    if (n.type === 'subTable') {
      out[n.code] =
        n.props && 'defaultValue' in n.props && Array.isArray(n.props.defaultValue)
          ? n.props.defaultValue
          : []
      continue
    }
    if (n.type !== 'column' && n.type !== 'tabs') {
      if (n.props && 'defaultValue' in n.props) {
        out[n.code] = n.props.defaultValue
      }
    }
    /* 子表列值在行数组里，不并入主表 values */
    if (n.children?.length) walk(n.children, out)
  }
}

export function collectDefaultValues(schema: FormSchema): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  walk(schema.fields, out)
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
