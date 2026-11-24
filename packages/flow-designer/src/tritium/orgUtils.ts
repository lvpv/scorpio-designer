/**
 * 扁平组织 → 树（对齐 lab orgUtils.js；不依赖 Naive）
 */

export type OrgItem = { id: string; name: string; parentId?: string | null }

export type OrgTreeNode = {
  key: string
  label: string
  children?: OrgTreeNode[]
}

export function buildOrgTree(orgs: OrgItem[]): OrgTreeNode[] {
  const map = new Map<string, OrgTreeNode>()
  for (const org of orgs || []) {
    map.set(org.id, {
      key: org.id,
      label: org.name,
      children: [],
    })
  }
  const roots: OrgTreeNode[] = []
  for (const org of orgs || []) {
    const node = map.get(org.id)
    if (!node) continue
    if (org.parentId && map.has(org.parentId)) {
      map.get(org.parentId)!.children!.push(node)
    } else {
      roots.push(node)
    }
  }
  pruneEmptyChildren(roots)
  return roots
}

function pruneEmptyChildren(nodes: OrgTreeNode[]) {
  for (const node of nodes) {
    if (node.children?.length) pruneEmptyChildren(node.children)
    else delete node.children
  }
}

/** 取某部门及其全部下级 id */
export function collectOrgSubtreeIds(orgs: OrgItem[], rootId: string): string[] {
  const childrenMap = new Map<string, string[]>()
  for (const org of orgs || []) {
    const pid = org.parentId || ''
    if (!childrenMap.has(pid)) childrenMap.set(pid, [])
    childrenMap.get(pid)!.push(org.id)
  }
  const out: string[] = []
  const stack = [rootId]
  while (stack.length) {
    const id = stack.pop()
    if (!id || out.includes(id)) continue
    out.push(id)
    for (const kid of childrenMap.get(id) || []) stack.push(kid)
  }
  return out
}

/** 氚云头像字：取姓名末字 */
export function avatarLetter(name?: string) {
  const s = String(name || '').trim()
  return s ? s.slice(-1) : '?'
}
