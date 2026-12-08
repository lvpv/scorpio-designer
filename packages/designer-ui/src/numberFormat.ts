/**
 * 数字控件「格式」：数值 / 百分比（对标氚云）
 * 百分比：展示后缀 %，存盘仍为数字本身（如 50 表示 50%）
 */
export type NumberFormat = 'number' | 'percent'

export const NUMBER_FORMAT_OPTIONS: { label: string; value: NumberFormat }[] = [
  { label: '数值', value: 'number' },
  { label: '百分比', value: 'percent' },
]

export function normalizeNumberFormat(raw: unknown): NumberFormat {
  return raw === 'percent' ? 'percent' : 'number'
}
