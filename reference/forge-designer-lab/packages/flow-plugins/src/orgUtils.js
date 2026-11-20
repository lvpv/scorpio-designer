/**
 * 扁平组织 → n-tree 节点
 * @param {Array<{ id: string, name: string, parentId?: string|null }>} orgs
 * @returns {import('naive-ui').TreeOption[]}
 */
export function buildOrgTree(orgs) {
  const map = new Map()
  for (const org of orgs || []) {
    map.set(org.id, {
      key: org.id,
      label: org.name,
      children: [],
    })
  }
  const roots = []
  for (const org of orgs || []) {
    const node = map.get(org.id)
    if (org.parentId && map.has(org.parentId))
      map.get(org.parentId).children.push(node)
    else
      roots.push(node)
  }
  pruneEmptyChildren(roots)
  return roots
}

function pruneEmptyChildren(nodes) {
  for (const node of nodes) {
    if (node.children?.length)
      pruneEmptyChildren(node.children)
    else
      delete node.children
  }
}

/** 取某部门及其全部下级 id */
export function collectOrgSubtreeIds(orgs, rootId) {
  const childrenMap = new Map()
  for (const org of orgs || []) {
    const pid = org.parentId || ''
    if (!childrenMap.has(pid))
      childrenMap.set(pid, [])
    childrenMap.get(pid).push(org.id)
  }
  const out = []
  const stack = [rootId]
  while (stack.length) {
    const id = stack.pop()
    if (!id || out.includes(id))
      continue
    out.push(id)
    const kids = childrenMap.get(id) || []
    for (const kid of kids)
      stack.push(kid)
  }
  return out
}

/** 氚云头像字：取姓名末字 */
export function avatarLetter(name) {
  const s = String(name || '').trim()
  return s ? s.slice(-1) : '?'
}
