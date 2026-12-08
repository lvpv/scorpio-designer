/**
 * 人员信息填充（fillMap）：选人后把档案属性写入目标字段。
 * 对标验证仓 applyUserFill；设计器预览 / 渲染器共用。
 */
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  USER_FILL_FIELD_OPTIONS,
  type OrgEntity,
  type UserFillKey,
} from './orgCatalog'

/** 与属性面板 FILL_COMPAT 对齐：跨类型目标直接跳过 */
export const USER_FILL_COMPAT: Record<UserFillKey, string[]> = {
  department: ['deptSelect', 'deptMulti', 'ownerDept'],
  gender: ['input', 'textarea', 'select', 'radio', 'dictSelect'],
  email: ['input', 'textarea'],
  mobile: ['input', 'textarea'],
  employeeNo: ['input', 'textarea', 'number'],
  position: ['input', 'textarea', 'select', 'dictSelect'],
  joinDate: ['date', 'dateRange'],
}

export type UserFillProfile = Partial<
  Record<UserFillKey, unknown> & {
    department?: unknown
    orgName?: unknown
    orgId?: unknown
    deptName?: unknown
  }
>

export function userProfileFromEntity(
  user: OrgEntity | null | undefined,
): UserFillProfile | null {
  if (!user) return null
  const extra = (user as OrgEntity & { profile?: UserFillProfile }).profile
  return {
    department: user.deptName || extra?.department || extra?.orgName || '',
    gender: extra?.gender ?? '',
    email: extra?.email ?? '',
    mobile: extra?.mobile ?? '',
    employeeNo: extra?.employeeNo ?? '',
    position: extra?.position ?? '',
    joinDate: extra?.joinDate ?? '',
    ...extra,
  }
}

function attrOf(
  profile: UserFillProfile | null,
  attrKey: string,
): unknown {
  if (!profile) return ''
  if (attrKey === 'department') {
    return (
      profile.department ||
      profile.orgName ||
      profile.deptName ||
      profile.orgId ||
      ''
    )
  }
  return profile[attrKey as UserFillKey] ?? ''
}

export function findFieldByCode(
  nodes: FormFieldNode[] | undefined,
  code: string,
): FormFieldNode | null {
  for (const n of nodes || []) {
    if (n.code === code) return n
    if (n.children?.length) {
      const hit = findFieldByCode(n.children, code)
      if (hit) return hit
    }
  }
  return null
}

/**
 * 按 fillMap 生成目标字段 patch。
 * @param user 选中人员；null/空表示清空映射目标
 */
export function buildUserFillPatch(
  fillMap: Record<string, string> | null | undefined,
  user: OrgEntity | null | undefined,
  fields: FormFieldNode[],
  profile?: UserFillProfile | null,
): Record<string, unknown> {
  if (!fillMap || typeof fillMap !== 'object') return {}
  const resolved = profile ?? userProfileFromEntity(user)
  const patch: Record<string, unknown> = {}
  for (const [attrKey, targetId] of Object.entries(fillMap)) {
    if (!targetId) continue
    const target = findFieldByCode(fields, targetId)
    if (!target) continue
    const allow =
      USER_FILL_COMPAT[attrKey as UserFillKey] || (['input'] as string[])
    if (!allow.includes(target.type)) continue
    let raw: unknown = attrOf(resolved, attrKey)
    if (
      attrKey === 'joinDate' &&
      raw &&
      (target.type === 'date' || target.type === 'dateRange')
    ) {
      const t = Date.parse(String(raw).replace(/-/g, '/'))
      if (Number.isFinite(t)) {
        const d = new Date(t)
        const y = d.getFullYear()
        const m = String(d.getMonth() + 1).padStart(2, '0')
        const day = String(d.getDate()).padStart(2, '0')
        raw = `${y}-${m}-${day}`
      }
    }
    if (target.type === 'number' && raw !== '' && raw != null) {
      const n = Number(raw)
      if (Number.isFinite(n)) raw = n
    }
    if (
      (target.type === 'deptSelect' || target.type === 'ownerDept') &&
      raw != null &&
      raw !== ''
    ) {
      if (typeof raw === 'string') {
        raw = { id: String(raw), name: String(raw), kind: 'dept' }
      }
    }
    patch[targetId] = user ? raw : target.type === 'number' ? null : ''
  }
  return patch
}

export { USER_FILL_FIELD_OPTIONS }
