/**
 * 字段树工具：查找 / 更新 / 删除 / 向容器追加子节点。
 */
import { createFormCode, nextFieldCode, type FormFieldNode } from '@scorpio/designer-core'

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

/** 从树中批量移除多个 code（画布→容器原子搬迁用） */
export function removeNodes(
  nodes: FormFieldNode[],
  codes: Set<string>,
): FormFieldNode[] {
  if (!codes.size) return nodes
  const next: FormFieldNode[] = []
  for (const n of nodes) {
    if (codes.has(n.code)) continue
    next.push(
      n.children?.length
        ? { ...n, children: removeNodes(n.children, codes) }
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
  return type === 'column' || type === 'tabs' || type === 'subTable'
}

/** 扁平化字段树（深度优先），供属性面板选字段等 */
export function flattenFields(nodes: FormFieldNode[]): FormFieldNode[] {
  const out: FormFieldNode[] = []
  const walk = (list: FormFieldNode[]) => {
    for (const n of list) {
      out.push(n)
      if (n.children?.length) walk(n.children)
    }
  }
  walk(nodes)
  return out
}

/**
 * 可作为显隐依赖的字段：排除自身与布局容器。
 */
export function visibilityFieldCandidates(
  nodes: FormFieldNode[],
  excludeCode?: string | null,
): FormFieldNode[] {
  return flattenFields(nodes).filter(
    (n) => n.code !== excludeCode && !isContainerType(n.type),
  )
}

/** 公式左栏字段树（含子表分组，对齐氚云） */
export type FormulaTreeNode = {
  code: string
  label: string
  /** 控件类型，供 chip 分色 */
  fieldType?: string
  children?: Array<{ code: string; label: string; fieldType?: string }>
}

/** 日期范围在公式中拆成的起止子变量（存盘 `{Fxxx.start}` / `{Fxxx.end}`） */
export const DATE_RANGE_FORMULA_PARTS = [
  { code: 'start', label: '开始日期', fieldType: 'date' },
  { code: 'end', label: '结束日期', fieldType: 'date' },
] as const

export type FormulaFieldTreeOptions = {
  /**
   * 编辑日期范围自身默认值公式时：排除正在编辑的那一侧，
   * 仍保留另一侧（如开始公式可引用结束日期）。
   */
  excludeRangePart?: 'start' | 'end' | null
}

/**
 * 公式编辑器字段树：
 * - 普通字段扁平
 * - 日期范围拆成 start/end 两个子变量（插入 `字段码.start` / `字段码.end`）
 * - 子表带 children（列 code 仍为 F 码；插入时弹层拼 `子表码.F码`）
 * - column/tabs 递归展开
 */
export function formulaFieldTree(
  nodes: FormFieldNode[],
  excludeCode?: string | null,
  opts?: FormulaFieldTreeOptions,
): FormulaTreeNode[] {
  const out: FormulaTreeNode[] = []
  for (const n of nodes) {
    if (n.type === 'subTable') {
      if (n.code === excludeCode) continue
      out.push({
        code: n.code,
        label: String(n.label || n.code),
        fieldType: n.type,
        children: (n.children || [])
          .filter((c) => c.code !== excludeCode && !isContainerType(c.type))
          .map((c) => ({
            code: c.code,
            label: String(c.label || c.code),
            fieldType: c.type,
          })),
      })
      continue
    }
    if (n.type === 'column' || n.type === 'tabs') {
      out.push(...formulaFieldTree(n.children || [], excludeCode, opts))
      continue
    }
    if (n.type === 'dateRange') {
      const parts = DATE_RANGE_FORMULA_PARTS.filter((p) => {
        if (n.code !== excludeCode) return true
        // 编辑本字段：只排除当前侧，另一侧仍可引用
        if (opts?.excludeRangePart) return p.code !== opts.excludeRangePart
        return false
      }).map((p) => ({
        code: p.code,
        label: p.label,
        fieldType: p.fieldType,
      }))
      if (!parts.length) continue
      out.push({
        code: n.code,
        label: String(n.label || n.code),
        fieldType: n.type,
        children: parts,
      })
      continue
    }
    if (n.code === excludeCode) continue
    if (!isContainerType(n.type)) {
      out.push({
        code: n.code,
        label: String(n.label || n.code),
        fieldType: n.type,
      })
    }
  }
  return out
}

/** code 是否在 root 子树内（含自身） */
export function containsCode(root: FormFieldNode, code: string): boolean {
  if (root.code === code) return true
  return (root.children ?? []).some((c) => containsCode(c, code))
}

/** 抽出节点（深拷贝树其余部分）；未找到则 extracted=null */
export function extractNode(
  nodes: FormFieldNode[],
  code: string,
): { nodes: FormFieldNode[]; extracted: FormFieldNode | null } {
  let extracted: FormFieldNode | null = null
  const walk = (list: FormFieldNode[]): FormFieldNode[] => {
    const next: FormFieldNode[] = []
    for (const n of list) {
      if (n.code === code) {
        extracted = n
        continue
      }
      next.push(
        n.children?.length ? { ...n, children: walk(n.children) } : n,
      )
    }
    return next
  }
  return { nodes: walk(nodes), extracted }
}

/** 插入到指定父级（null=根）的 index 位置 */
export function insertAt(
  nodes: FormFieldNode[],
  node: FormFieldNode,
  parentCode: string | null,
  index: number,
): FormFieldNode[] {
  if (!parentCode) {
    const next = [...nodes]
    const i = Math.max(0, Math.min(index, next.length))
    next.splice(i, 0, node)
    return next
  }
  return nodes.map((n) => {
    if (n.code === parentCode) {
      const children = [...(n.children ?? [])]
      const i = Math.max(0, Math.min(index, children.length))
      children.splice(i, 0, node)
      return { ...n, children }
    }
    if (n.children?.length) {
      return { ...n, children: insertAt(n.children, node, parentCode, index) }
    }
    return n
  })
}

/**
 * 将 source 挪到 anchor 前/后（同级插入到 anchor 所在列表）。
 * 禁止把节点挪到自己的子孙旁（即 anchor 在 source 子树内）。
 */
export function moveRelative(
  nodes: FormFieldNode[],
  sourceCode: string,
  anchorCode: string,
  place: 'before' | 'after',
): FormFieldNode[] {
  if (sourceCode === anchorCode) return nodes
  const source = findNode(nodes, sourceCode)
  if (!source || containsCode(source, anchorCode)) return nodes

  const { nodes: without, extracted } = extractNode(nodes, sourceCode)
  if (!extracted) return nodes

  const info = findParent(without, anchorCode)
  if (!info) return nodes
  const parentCode = info.parent?.code ?? null
  const index = place === 'after' ? info.index + 1 : info.index
  return insertAt(without, extracted, parentCode, index)
}

/** 挪进容器末尾；禁止挪进自己或子孙容器 */
export function moveInto(
  nodes: FormFieldNode[],
  sourceCode: string,
  containerCode: string,
): FormFieldNode[] {
  if (sourceCode === containerCode) return nodes
  const source = findNode(nodes, sourceCode)
  const container = findNode(nodes, containerCode)
  if (!source || !container || !isContainerType(container.type)) return nodes
  if (containsCode(source, containerCode)) return nodes

  const { nodes: without, extracted } = extractNode(nodes, sourceCode)
  if (!extracted) return nodes
  const fresh = findNode(without, containerCode)
  const index = fresh?.children?.length ?? 0
  return insertAt(without, extracted, containerCode, index)
}

/**
 * 深拷贝子树并分配新 F 码（含子孙）。
 * @returns 新节点与用过的下一个 seq
 */
export function cloneSubtree(
  node: FormFieldNode,
  currentSeq: number,
): { node: FormFieldNode; nextSeq: number } {
  let seq = currentSeq
  const walk = (n: FormFieldNode): FormFieldNode => {
    /* 子表容器用新的 D 族对象码；列仍走 F 序号 */
    const code =
      n.type === 'subTable'
        ? createFormCode()
        : (() => {
            const next = nextFieldCode(seq)
            seq = next.nextSeq
            return next.code
          })()
    const children = n.children?.map(walk)
    const raw = JSON.parse(JSON.stringify(n)) as FormFieldNode
    delete raw.children
    return { ...raw, code, ...(children ? { children } : {}) }
  }
  return { node: walk(node), nextSeq: seq }
}
