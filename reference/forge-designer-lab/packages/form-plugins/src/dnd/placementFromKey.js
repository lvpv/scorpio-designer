/**
 * 放置规则：优先读 FieldPlugin.placement，否则回退到硬编码禁入集合。
 */
import {
  LAYOUT_FORBIDDEN,
  SUBTABLE_FORBIDDEN,
  TABS_FORBIDDEN,
} from './sortablePresets.js'

export function placementForKey(componentKey) {
  return {
    allowInColumn: !LAYOUT_FORBIDDEN.has(componentKey),
    allowInSubTable: !SUBTABLE_FORBIDDEN.has(componentKey),
    allowInTabs: !TABS_FORBIDDEN.has(componentKey),
  }
}

export function resolveAllowInColumn(field, registry) {
  if (!field)
    return false
  const p = registry?.getField?.(field.componentKey)?.placement
  if (p?.allowInColumn != null)
    return !!p.allowInColumn
  return !LAYOUT_FORBIDDEN.has(field.componentKey)
}

export function resolveAllowInSubTable(field, registry) {
  if (!field)
    return false
  const p = registry?.getField?.(field.componentKey)?.placement
  if (p?.allowInSubTable != null)
    return !!p.allowInSubTable
  return !SUBTABLE_FORBIDDEN.has(field.componentKey)
}

export function resolveAllowInTabs(field, registry) {
  if (!field)
    return false
  const p = registry?.getField?.(field.componentKey)?.placement
  if (p?.allowInTabs != null)
    return !!p.allowInTabs
  return !TABS_FORBIDDEN.has(field.componentKey)
}
