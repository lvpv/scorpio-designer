/**
 * 子表列宽：氚云 GridViewControlWidthMap 为底（验证仓同源）。
 * 优先级：widthOverrides[code] → props.columnWidth → 类型默认 → 180
 */
import type { FormFieldNode } from '@scorpio/designer-core'

export const GRID_COL_WIDTH_BY_KEY: Record<string, number> = {
  input: 180,
  textarea: 288,
  date: 200,
  dateRange: 240,
  datetime: 200,
  number: 180,
  radio: 180,
  checkbox: 144,
  select: 180,
  switch: 144,
  fileUpload: 288,
  imageUpload: 214,
  address: 288,
  location: 180,
  color: 144,
  rate: 160,
  iconSelect: 160,
  description: 192,
  formula: 144,
  summary: 144,
  money: 180,
}

export const GRID_COL_DEFAULT_WIDTH = 180

export function defaultWidthForKey(type: string): number {
  return GRID_COL_WIDTH_BY_KEY[type] || GRID_COL_DEFAULT_WIDTH
}

export function gridColWidthPx(
  node: FormFieldNode | null | undefined,
  overrideMap?: Record<string, number> | null,
): number {
  const code = node?.code
  if (code && overrideMap && Number(overrideMap[code]) > 0) {
    return Number(overrideMap[code])
  }
  const custom = Number(node?.props?.columnWidth)
  if (custom > 0) return custom
  return defaultWidthForKey(node?.type || '')
}

export function gridColStyle(
  node: FormFieldNode | null | undefined,
  overrideMap?: Record<string, number> | null,
): Record<string, string> {
  const w = gridColWidthPx(node, overrideMap)
  return {
    width: `${w}px`,
    minWidth: `${w}px`,
    maxWidth: `${w}px`,
    flex: `0 0 ${w}px`,
  }
}
