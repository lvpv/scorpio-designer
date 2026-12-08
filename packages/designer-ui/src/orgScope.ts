/**
 * 人员/部门「选择范围」· 对标氚云 unitSelectionRange
 * 同一弹窗内可选：部门 / 角色 / 部门控件 / 其他参数
 */
import {
  ORG_SCOPE_NONE,
  collectOrgSubtreeIds,
  flattenOrgTree,
  normalizeOrgSelection,
  normalizeScopeIds,
  orgEntityId,
  scopeOrgTree,
  type OrgEntity,
  type OrgSelectValue,
} from './orgCatalog'

/** 范围条目类型 */
export type OrgScopeKind = 'dept' | 'user' | 'role' | 'field' | 'preset'

export type OrgScopeItem = {
  id: string
  name: string
  kind: OrgScopeKind
}

export type OrgScopeConfig = {
  items: OrgScopeItem[]
  /** 选中部门后是否包含子部门（人员/子部门），默认 true */
  includeChildren: boolean
}

/** 其他参数 · 当前用户所在部门（对标氚云 id=-1） */
export const ORG_SCOPE_PRESET_CURRENT_DEPT: OrgScopeItem = {
  id: '-1',
  name: '当前用户所在部门',
  kind: 'preset',
}

/** 默认值弹窗确定结果（固定值实体 / 动态参数） */
export type OrgDefaultConfirm = {
  mode: 'static' | 'currentUser' | 'currentDept'
  value: OrgSelectValue
}

export function normalizeOrgScopeItems(raw: unknown): OrgScopeItem[] {
  if (!Array.isArray(raw)) return []
  const out: OrgScopeItem[] = []
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue
    const o = row as Record<string, unknown>
    const id = orgEntityId(o)
    if (!id) continue
    const kind = String(o.kind || 'dept') as OrgScopeKind
    const allowed: OrgScopeKind[] = ['dept', 'user', 'role', 'field', 'preset']
    out.push({
      id,
      name: String(o.name || id),
      kind: allowed.includes(kind) ? kind : 'dept',
    })
  }
  return out
}

/**
 * 归一范围配置；兼容旧版 selectScopeIds + selectScopeField。
 * @param fieldMode user=人员控件（旧 ids 视为人员）；dept=部门控件（旧 ids 视为部门）
 */
export function normalizeOrgScopeConfig(
  props: Record<string, unknown> | undefined | null,
  fieldMode: 'user' | 'dept' = 'user',
): OrgScopeConfig {
  const p = props || {}
  const includeChildren = p.selectScopeIncludeChildren !== false
  const fromNew = normalizeOrgScopeItems(p.selectScope)
  if (fromNew.length) {
    return { items: fromNew, includeChildren }
  }
  const items: OrgScopeItem[] = []
  const legacyIds = normalizeScopeIds(p.selectScopeIds)
  const legacyKind: OrgScopeKind = fieldMode === 'dept' ? 'dept' : 'user'
  for (const id of legacyIds) {
    items.push({ id, name: id, kind: legacyKind })
  }
  const fieldCode = String(p.selectScopeField ?? '').trim()
  if (fieldCode && !items.some((x) => x.kind === 'field' && x.id === fieldCode)) {
    items.push({ id: fieldCode, name: fieldCode, kind: 'field' })
  }
  return { items, includeChildren }
}

export function orgScopeConfigToProps(cfg: OrgScopeConfig): {
  selectScope: OrgScopeItem[]
  selectScopeIncludeChildren: boolean
  selectScopeIds: string[]
  selectScopeField: string
} {
  const items = cfg.items.map((x) => ({ ...x }))
  const field = items.find((x) => x.kind === 'field')
  /* 兼容旧键：静态 dept/user id 仍写入 selectScopeIds；首个 field 写入 selectScopeField */
  const selectScopeIds = items
    .filter((x) => x.kind === 'dept' || x.kind === 'user')
    .map((x) => x.id)
  return {
    selectScope: items,
    selectScopeIncludeChildren: cfg.includeChildren !== false,
    selectScopeIds,
    selectScopeField: field?.id || '',
  }
}

export type ResolveOrgScopeContext = {
  values?: Record<string, unknown>
  /** 当前用户部门 id（preset -1） */
  currentOrgId?: string
}

/**
 * 将范围配置解析为运行时「组织节点 id」列表（部门或人员）。
 * - null：不限制
 * - [ORG_SCOPE_NONE]：已配置范围但当前无有效值（如部门控件未选）
 */
export function resolveOrgScopeNodeIds(
  cfg: OrgScopeConfig,
  ctx: ResolveOrgScopeContext = {},
): string[] | null {
  const items = cfg.items || []
  if (!items.length) return null

  const ids: string[] = []
  let hasFieldOrPreset = false
  let fieldOrPresetResolved = false

  for (const it of items) {
    if (it.kind === 'dept' || it.kind === 'user' || it.kind === 'role') {
      ids.push(it.id)
      continue
    }
    if (it.kind === 'field') {
      hasFieldOrPreset = true
      const raw = ctx.values?.[it.id]
      const got = normalizeOrgSelection(raw, true).map((e) => e.id).filter(Boolean)
      if (got.length) {
        fieldOrPresetResolved = true
        ids.push(...got)
      }
      continue
    }
    if (it.kind === 'preset') {
      hasFieldOrPreset = true
      if (it.id === '-1' || it.id === 'currentDept') {
        if (ctx.currentOrgId) {
          fieldOrPresetResolved = true
          ids.push(ctx.currentOrgId)
        }
      }
    }
  }

  const uniq = [...new Set(ids.filter(Boolean))]
  if (uniq.length) return uniq
  if (hasFieldOrPreset && !fieldOrPresetResolved) return [ORG_SCOPE_NONE]
  /* 仅有 role 等暂未解析类型且无静态 id → 视为空限制哨兵，避免放开成全部 */
  if (items.length) return [ORG_SCOPE_NONE]
  return null
}

/**
 * 按范围裁剪组织树。
 * includeChildren=false：只保留命中节点+祖先（不含子孙）。
 * includeChildren=true：命中+祖先+子孙。
 */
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
  return nodes.length
    ? filterKeep(nodes, keep)
    : []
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

/**
 * 人员列表按范围过滤。
 * - 范围含 user id → 直接命中
 * - 范围含 dept id → 直属人员；includeChildren 时含子孙部门人员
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
