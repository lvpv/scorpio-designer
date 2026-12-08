/**
 * 人员可见性（allowViewData）：
 * 控件勾选「允许所选人员查看数据」后，宿主用本工具收集 viewer 列表做 ACL。
 * 含子表行内人员列。
 */
import type { FormFieldNode, FormSchema } from '@scorpio/designer-core'
import {
  isOrgUserType,
  normalizeOrgSelection,
  orgFieldMultiple,
  type OrgEntity,
} from '@scorpio/designer-ui'

export type PersonVisibilityRule = {
  fieldCode: string
  /** 字段是否允许所选人员查看本表数据 */
  allowViewData: true
  /** 当前已选人员（扁平） */
  viewers: Array<{ id: string; name: string }>
  /** 所在子表码；主表为 null */
  subTableCode: string | null
  /** 子表行下标；主表为 null */
  rowIndex: number | null
}

function viewersFromValue(type: string, value: unknown): OrgEntity[] {
  if (!isOrgUserType(type)) return []
  return normalizeOrgSelection(value, orgFieldMultiple(type))
}

function walkMain(
  nodes: FormFieldNode[],
  values: Record<string, unknown>,
  out: PersonVisibilityRule[],
) {
  for (const n of nodes) {
    if (n.type === 'subTable') {
      const rows = Array.isArray(values[n.code])
        ? (values[n.code] as Record<string, unknown>[])
        : []
      rows.forEach((row, rowIndex) => {
        for (const col of n.children || []) {
          if (!isOrgUserType(col.type)) continue
          if (!col.props?.allowViewData) continue
          const viewers = viewersFromValue(col.type, row?.[col.code]).map(
            (u) => ({ id: u.id, name: u.name }),
          )
          out.push({
            fieldCode: col.code,
            allowViewData: true,
            viewers,
            subTableCode: n.code,
            rowIndex,
          })
        }
      })
      continue
    }
    if (n.children?.length) walkMain(n.children, values, out)
    if (!isOrgUserType(n.type)) continue
    if (!n.props?.allowViewData) continue
    const viewers = viewersFromValue(n.type, values[n.code]).map((u) => ({
      id: u.id,
      name: u.name,
    }))
    out.push({
      fieldCode: n.code,
      allowViewData: true,
      viewers,
      subTableCode: null,
      rowIndex: null,
    })
  }
}

/** 收集 schema 中 allowViewData 字段及其当前所选人员 */
export function collectPersonVisibility(
  schema: FormSchema,
  values: Record<string, unknown>,
): PersonVisibilityRule[] {
  const out: PersonVisibilityRule[] = []
  walkMain(schema.fields, values, out)
  return out
}

/** 去重后的可查看本表数据的人员 id 列表（宿主 ACL 入口） */
export function collectDataViewerIds(
  schema: FormSchema,
  values: Record<string, unknown>,
): string[] {
  const ids = new Set<string>()
  for (const rule of collectPersonVisibility(schema, values)) {
    for (const v of rule.viewers) {
      if (v.id) ids.add(v.id)
    }
  }
  return [...ids]
}
