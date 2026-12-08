/** 关联记录回填：源属性 → 目标字段 */

export type RelatedRecord = Record<string, unknown>

export function applyRelatedFillMap(
  fillMap: Record<string, string> | null | undefined,
  row: RelatedRecord | null,
): Record<string, unknown> {
  if (!fillMap || typeof fillMap !== 'object') return {}
  const patch: Record<string, unknown> = {}
  for (const [src, target] of Object.entries(fillMap)) {
    if (!target) continue
    patch[target] = row ? (row[src] ?? '') : ''
  }
  return patch
}
