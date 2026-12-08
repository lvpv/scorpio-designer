/**
 * 人员 / 部门多选 · 值模型
 * 从设计器 orgCatalog / orgScope 抽出，本目录自洽，不引用 @scorpio/*。
 */

export type OrgEntityKind = 'user' | 'dept'

export type OrgEntity = {
  id: string
  name: string
  kind: OrgEntityKind
  avatar?: string
  parentId?: string | null
  children?: OrgEntity[]
  deptName?: string
}

/** 单选实体、多选数组，或仅 id。多选组件默认回写实体数组。 */
export type OrgSelectValue = OrgEntity | OrgEntity[] | string | string[] | null

/** 关联范围未选出任何节点时的哨兵，不对应真实 id */
export const ORG_SCOPE_NONE = '__sd_org_scope_none__'

export function isOrgEntity(v: unknown): v is OrgEntity {
  return (
    !!v &&
    typeof v === 'object' &&
    typeof (v as OrgEntity).id === 'string' &&
    typeof (v as OrgEntity).name === 'string'
  )
}

export function orgEntityId(v: unknown): string {
  if (v == null || v === '') return ''
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (isOrgEntity(v)) return v.id
  if (typeof v === 'object' && v && 'id' in v) {
    return String((v as { id: unknown }).id ?? '')
  }
  return ''
}

export function orgEntityName(v: unknown): string {
  if (v == null || v === '') return ''
  if (typeof v === 'string' || typeof v === 'number') return String(v)
  if (isOrgEntity(v)) return v.name
  if (typeof v === 'object' && v) {
    const o = v as { name?: unknown; label?: unknown }
    return String(o.name ?? o.label ?? '')
  }
  return ''
}

/** 氚云字母头像取姓名末字（「李沁雨」→「雨」） */
export function orgAvatarLetter(name: string): string {
  const t = String(name || '').trim()
  return t ? t.slice(-1) : '?'
}

export function flattenOrgTree(nodes: OrgEntity[] | undefined | null): OrgEntity[] {
  const out: OrgEntity[] = []
  const walk = (list: OrgEntity[]) => {
    for (const n of list) {
      out.push(n)
      if (n.children?.length) walk(n.children)
    }
  }
  walk(nodes || [])
  return out
}

export function filterOrgTree(
  nodes: OrgEntity[],
  pred: (n: OrgEntity) => boolean,
): OrgEntity[] {
  const mapNode = (n: OrgEntity): OrgEntity | null => {
    const kids = (n.children || [])
      .map(mapNode)
      .filter((x): x is OrgEntity => Boolean(x))
    if (pred(n) || kids.length) {
      return { ...n, children: kids.length ? kids : undefined }
    }
    return null
  }
  return nodes.map(mapNode).filter((x): x is OrgEntity => Boolean(x))
}

export function orgDeptsOnly(nodes: OrgEntity[]): OrgEntity[] {
  return filterOrgTree(nodes, (n) => n.kind === 'dept')
}

export function orgUsersFlat(nodes: OrgEntity[]): OrgEntity[] {
  return flattenOrgTree(nodes).filter((n) => n.kind === 'user')
}

export function buildOrgLookup(nodes: OrgEntity[]): Map<string, OrgEntity> {
  const map = new Map<string, OrgEntity>()
  for (const n of flattenOrgTree(nodes)) map.set(n.id, n)
  return map
}

export function normalizeOrgSelection(
  raw: unknown,
  multiple: boolean,
  lookup?: Map<string, OrgEntity>,
): OrgEntity[] {
  const toEntity = (v: unknown): OrgEntity | null => {
    if (v == null || v === '') return null
    if (isOrgEntity(v)) return { ...v, kind: v.kind || 'user' }
    const id = orgEntityId(v)
    if (!id) return null
    const hit = lookup?.get(id)
    if (hit) return { ...hit }
    return { id, name: orgEntityName(v) || id, kind: 'user' }
  }
  if (Array.isArray(raw)) {
    const list = raw.map(toEntity).filter((x): x is OrgEntity => Boolean(x))
    return multiple ? list : list.slice(0, 1)
  }
  const one = toEntity(raw)
  return one ? [one] : []
}

export function orgSelectionModel(
  entities: OrgEntity[],
  multiple: boolean,
): OrgSelectValue {
  if (multiple) return entities.map((e) => ({ ...e }))
  return entities[0] ? { ...entities[0] } : null
}

export function collectOrgSubtreeIds(nodes: OrgEntity[], rootId: string): string[] {
  const flat = flattenOrgTree(nodes)
  const byParent = new Map<string, OrgEntity[]>()
  for (const n of flat) {
    const p = n.parentId || ''
    const list = byParent.get(p) || []
    list.push(n)
    byParent.set(p, list)
  }
  const out: string[] = []
  const walk = (id: string) => {
    out.push(id)
    for (const c of byParent.get(id) || []) walk(c.id)
  }
  walk(rootId)
  return out
}

/**
 * scopeIds 空 = 不限制。
 * 否则保留命中节点 + 祖先（树不断）+ 子孙。
 */
export function scopeOrgTree(
  nodes: OrgEntity[],
  scopeIds: string[] | null | undefined,
): OrgEntity[] {
  const scope = (scopeIds || []).map(String).filter(Boolean)
  if (!scope.length) return nodes
  if (scope.includes(ORG_SCOPE_NONE)) return []
  const allow = new Set(scope)
  const flat = flattenOrgTree(nodes)
  const byId = new Map(flat.map((n) => [n.id, n]))
  const keep = new Set<string>()
  for (const id of allow) {
    let cur = byId.get(id)
    while (cur) {
      keep.add(cur.id)
      cur = cur.parentId ? byId.get(cur.parentId) : undefined
    }
    for (const sid of collectOrgSubtreeIds(nodes, id)) keep.add(sid)
  }
  return filterOrgTree(nodes, (n) => keep.has(n.id))
}

function filterKeep(nodes: OrgEntity[], keep: Set<string>): OrgEntity[] {
  const mapNode = (n: OrgEntity): OrgEntity | null => {
    const kids = (n.children || [])
      .map(mapNode)
      .filter((x): x is OrgEntity => Boolean(x))
    if (keep.has(n.id) || kids.length) {
      return { ...n, children: kids.length ? kids : undefined }
    }
    return null
  }
  return nodes.map(mapNode).filter((x): x is OrgEntity => Boolean(x))
}

export function scopeOrgTreeByConfig(
  nodes: OrgEntity[],
  nodeIds: string[] | null,
  includeChildren: boolean,
): OrgEntity[] {
  if (nodeIds == null) return nodes
  if (!nodeIds.length || nodeIds.includes(ORG_SCOPE_NONE)) return []
  if (includeChildren) return scopeOrgTree(nodes, nodeIds)
  const allow = new Set(nodeIds.map(String))
  const flat = flattenOrgTree(nodes)
  const byId = new Map(flat.map((n) => [n.id, n]))
  const keep = new Set<string>()
  for (const id of allow) {
    let cur = byId.get(id)
    while (cur) {
      keep.add(cur.id)
      cur = cur.parentId ? byId.get(cur.parentId) : undefined
    }
  }
  return filterKeep(nodes, keep)
}

/**
 * 人员按范围过滤。
 * user id 直接命中；dept id 命中其直属人员；includeChildren 时含子孙部门人员。
 */
export function filterUsersByOrgScope(
  users: OrgEntity[],
  tree: OrgEntity[],
  nodeIds: string[] | null,
  includeChildren: boolean,
): OrgEntity[] {
  if (nodeIds == null) return users
  if (!nodeIds.length || nodeIds.includes(ORG_SCOPE_NONE)) return []
  const allowNodes = new Set(nodeIds.map(String))
  const deptAllow = new Set<string>()
  for (const id of allowNodes) {
    deptAllow.add(id)
    if (includeChildren) {
      for (const sid of collectOrgSubtreeIds(tree, id)) deptAllow.add(sid)
    }
  }
  return users.filter((u) => {
    if (allowNodes.has(u.id)) return true
    if (u.parentId && deptAllow.has(u.parentId)) return true
    return false
  })
}
