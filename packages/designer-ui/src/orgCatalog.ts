/**
 * 人员 / 部门选择 · 值模型与归一（对标氚云）
 * 组织数据由宿主 listUsers / listOrgs 注入；组件只消费与展示。
 */

export type OrgEntityKind = 'user' | 'dept'

/** 人员档案扩展（fillMap 可读） */
export type OrgUserProfile = {
  gender?: string
  email?: string
  mobile?: string
  employeeNo?: string
  position?: string
  joinDate?: string
  department?: string
  orgName?: string
  orgId?: string
  deptName?: string
}

export type OrgEntity = {
  id: string
  name: string
  kind: OrgEntityKind
  /** 头像 URL 或首字 */
  avatar?: string
  parentId?: string | null
  children?: OrgEntity[]
  /** 用户所属部门名（展示用） */
  deptName?: string
  /** 人员信息填充用档案（宿主 listUsers 可附带） */
  profile?: OrgUserProfile
}

/** 控件存盘 / 填报值：单选实体或实体数组；兼容纯 id 字符串 */
export type OrgSelectValue = OrgEntity | OrgEntity[] | string | string[] | null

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
  if (typeof v === 'object' && v && 'id' in v) return String((v as { id: unknown }).id ?? '')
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

/** 展平组织树 */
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

function isBlankParentId(pid: unknown): boolean {
  if (pid == null || pid === '') return true
  const s = String(pid)
  return s === '0' || s === 'null' || s === 'undefined'
}

/**
 * 扁平 parentId 列表 → 嵌套 children 树（部门选择器层级依赖此结构）。
 * 已带 children 的节点会先展平再重建，避免半树半平。
 *
 * 人员与部门 id 在 Ruoyi 中可能撞号：先建部门树，再把人员挂到对应部门下，
 * 避免 user 覆盖同 id 的 dept 导致左树丢失根节点。
 */
export function buildOrgTree(nodes: OrgEntity[] | undefined | null): OrgEntity[] {
  const flat = flattenOrgTree(nodes)
  if (!flat.length) return []

  const depts = flat.filter((n) => n.kind === 'dept')
  const users = flat.filter((n) => n.kind === 'user')
  const others = flat.filter((n) => n.kind !== 'dept' && n.kind !== 'user')

  const byDeptId = new Map<string, OrgEntity>()
  for (const n of depts) {
    byDeptId.set(n.id, { ...n, children: [] })
  }

  const roots: OrgEntity[] = []
  for (const n of byDeptId.values()) {
    const pid = isBlankParentId(n.parentId) ? null : String(n.parentId)
    if (pid && byDeptId.has(pid) && pid !== n.id) {
      byDeptId.get(pid)!.children!.push(n)
    } else {
      roots.push(n)
    }
  }

  for (const u of users) {
    const node: OrgEntity = { ...u }
    delete node.children
    const pid = isBlankParentId(u.parentId) ? null : String(u.parentId)
    if (pid && byDeptId.has(pid)) {
      byDeptId.get(pid)!.children!.push(node)
    } else {
      roots.push(node)
    }
  }

  // 无 kind 的历史数据：按原 parentId 逻辑挂到部门树，避免静默丢弃
  for (const n of others) {
    const node: OrgEntity = { ...n, children: [] }
    const pid = isBlankParentId(n.parentId) ? null : String(n.parentId)
    if (pid && byDeptId.has(pid) && pid !== n.id) {
      byDeptId.get(pid)!.children!.push(node)
    } else {
      roots.push(node)
    }
  }

  const clean = (list: OrgEntity[]): OrgEntity[] =>
    list.map((n) => {
      const kids = clean(n.children || [])
      const next: OrgEntity = { ...n }
      delete next.children
      if (kids.length) next.children = kids
      return next
    })

  return clean(roots)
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

/** 将 model 归一为实体列表（按 lookup 补全 name） */
export function normalizeOrgSelection(
  raw: unknown,
  multiple: boolean,
  lookup?: Map<string, OrgEntity> | Record<string, OrgEntity>,
): OrgEntity[] {
  const get = (id: string): OrgEntity | undefined => {
    if (!lookup) return undefined
    if (lookup instanceof Map) return lookup.get(id)
    return lookup[id]
  }
  const toEntity = (v: unknown): OrgEntity | null => {
    if (v == null || v === '') return null
    if (isOrgEntity(v)) return { ...v, kind: v.kind || 'user' }
    const id = orgEntityId(v)
    if (!id) return null
    const hit = get(id)
    if (hit) return { ...hit }
    return {
      id,
      name: orgEntityName(v) || id,
      kind: 'user',
    }
  }

  if (Array.isArray(raw)) {
    const list = raw.map(toEntity).filter((x): x is OrgEntity => Boolean(x))
    return multiple ? list : list.slice(0, 1)
  }
  const one = toEntity(raw)
  if (!one) return []
  return multiple ? [one] : [one]
}

export function orgSelectionModel(
  entities: OrgEntity[],
  multiple: boolean,
): OrgSelectValue {
  if (multiple) return entities.map((e) => ({ ...e }))
  return entities[0] ? { ...entities[0] } : null
}

/**
 * id → 实体。人员/部门 id 撞号时，可用 preferKind 指定优先保留的一侧。
 */
export function buildOrgLookup(
  nodes: OrgEntity[],
  preferKind?: OrgEntityKind,
): Map<string, OrgEntity> {
  const map = new Map<string, OrgEntity>()
  for (const n of flattenOrgTree(nodes)) {
    const prev = map.get(n.id)
    if (!prev) {
      map.set(n.id, n)
      continue
    }
    if (preferKind) {
      if (n.kind === preferKind && prev.kind !== preferKind) map.set(n.id, n)
      else if (n.kind === prev.kind) map.set(n.id, n)
      continue
    }
    map.set(n.id, n)
  }
  return map
}

/** 头像首字 */
/** 氚云字母头像取姓名末字（如「李沁雨」→「雨」） */
export function orgAvatarLetter(name: string): string {
  const t = String(name || '').trim()
  return t ? t.slice(-1) : '?'
}

/** 收集某节点及其全部子孙 id */
export function collectOrgSubtreeIds(
  nodes: OrgEntity[],
  rootId: string,
): string[] {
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

/** 关联部门控件未选值时的空范围哨兵（不匹配任何真实组织 id） */
export const ORG_SCOPE_NONE = '__sd_org_scope_none__'

/**
 * scopeIds 空=全部。
 * 否则保留：命中节点 + 祖先（树不断裂）+ 子孙（含子部门/人员，对标氚云「限定在某部门下」）。
 */
export function scopeOrgTree(
  nodes: OrgEntity[],
  scopeIds: string[] | null | undefined,
): OrgEntity[] {
  const scope = (scopeIds || []).map(String).filter(Boolean)
  if (!scope.length) return nodes
  if (scope.includes(ORG_SCOPE_NONE)) {
    return []
  }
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
    for (const sid of collectOrgSubtreeIds(nodes, id)) {
      keep.add(sid)
    }
  }
  return filterOrgTree(nodes, (n) => keep.has(n.id))
}

/** 从部门控件填报值解析出部门 id 列表 */
export function scopeIdsFromFieldValue(raw: unknown): string[] {
  return normalizeOrgSelection(raw, true).map((e) => e.id).filter(Boolean)
}

/**
 * 合并静态范围 + 关联部门控件取值。
 * - 未配置关联控件：空静态 → null（不限）；有静态 → 静态 id
 * - 已配置关联控件且控件无值、亦无静态 → `[ORG_SCOPE_NONE]`（无可选项，需先选部门）
 */
export function mergeOrgScopeIds(
  staticIds: string[] | null | undefined,
  fieldIds: string[] | null | undefined,
  opts?: { hasScopeField?: boolean },
): string[] | null {
  const fixed = (staticIds || []).map(String).filter(Boolean)
  const fromField = (fieldIds || []).map(String).filter(Boolean)
  const merged = [...new Set([...fixed, ...fromField])]
  if (merged.length) return merged
  if (opts?.hasScopeField) return [ORG_SCOPE_NONE]
  return null
}

/** 从树中只取 dept / user 叶子视图 */
export function orgDeptsOnly(nodes: OrgEntity[]): OrgEntity[] {
  return filterOrgTree(nodes, (n) => n.kind === 'dept')
}

export function orgUsersFlat(nodes: OrgEntity[]): OrgEntity[] {
  return flattenOrgTree(nodes).filter((n) => n.kind === 'user')
}

/** selectScopeIds 归一为 string[] */
export function normalizeScopeIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((v) => orgEntityId(v))
    .filter(Boolean)
}

/** 人员/部门字段 type */
export const ORG_USER_TYPES = ['userSelect', 'userMulti'] as const
export const ORG_DEPT_TYPES = ['deptSelect', 'deptMulti'] as const
export const ORG_FIELD_TYPES = [
  ...ORG_USER_TYPES,
  ...ORG_DEPT_TYPES,
] as const

export function isOrgUserType(type: string): boolean {
  return (ORG_USER_TYPES as readonly string[]).includes(type)
}

export function isOrgDeptType(type: string): boolean {
  return (ORG_DEPT_TYPES as readonly string[]).includes(type)
}

export function isOrgFieldType(type: string): boolean {
  return (ORG_FIELD_TYPES as readonly string[]).includes(type)
}

export function orgFieldMultiple(type: string): boolean {
  return type === 'userMulti' || type === 'deptMulti'
}

export function orgFieldKind(type: string): OrgEntityKind {
  return isOrgDeptType(type) ? 'dept' : 'user'
}

/** 人员信息填充字段（对标氚云） */
export const USER_FILL_FIELD_OPTIONS = [
  { key: 'department', label: '部门' },
  { key: 'gender', label: '性别' },
  { key: 'email', label: '邮件' },
  { key: 'mobile', label: '手机' },
  { key: 'employeeNo', label: '工号' },
  { key: 'position', label: '职位' },
  { key: 'joinDate', label: '入职日期' },
] as const

export type UserFillKey = (typeof USER_FILL_FIELD_OPTIONS)[number]['key']
