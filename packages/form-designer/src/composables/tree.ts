/**
 * 字段树工具：查找 / 更新 / 删除 / 向容器追加子节点。
 */
import type { FormFieldNode } from '@scorpio/core'

export function findNode(
  nodes: FormFieldNode[],
  code: string,
): FormFieldNode | null {
  for (const n of nodes) {
    if (n.code === code) return n
    if (n.children?.length) {
      const hit = findNode(n.children, code)
      if (hit) return hit
    }
  }
  return null
}

export function findParent(
  nodes: FormFieldNode[],
  code: string,
  parent: FormFieldNode | null = null,
): { parent: FormFieldNode | null; list: FormFieldNode[]; index: number } | null {
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]!
    if (n.code === code) return { parent, list: nodes, index: i }
    if (n.children?.length) {
      const hit = findParent(n.children, code, n)
      if (hit) return hit
    }
  }
  return null
}

/** 不可变更新：按 code 替换节点 */
export function updateNode(
  nodes: FormFieldNode[],
  code: string,
  patch: Partial<FormFieldNode>,
): FormFieldNode[] {
  return nodes.map((n) => {
    if (n.code === code) return { ...n, ...patch, props: { ...n.props, ...patch.props } }
    if (n.children?.length) {
      return { ...n, children: updateNode(n.children, code, patch) }
    }
    return n
  })
}

export function removeNode(nodes: FormFieldNode[], code: string): FormFieldNode[] {
  const next: FormFieldNode[] = []
  for (const n of nodes) {
    if (n.code === code) continue
    next.push(
      n.children?.length
        ? { ...n, children: removeNode(n.children, code) }
        : n,
    )
  }
  return next
}

/** 向指定容器追加子节点；containerCode 为空则追加到根 */
export function appendNode(
  nodes: FormFieldNode[],
  node: FormFieldNode,
  containerCode?: string | null,
): FormFieldNode[] {
  if (!containerCode) return [...nodes, node]
  return nodes.map((n) => {
    if (n.code === containerCode) {
      const children = [...(n.children ?? []), node]
      return { ...n, children }
    }
    if (n.children?.length) {
      return { ...n, children: appendNode(n.children, node, containerCode) }
    }
    return n
  })
}

export function isContainerType(type: string): boolean {
  return type === 'column' || type === 'tabs'
}
