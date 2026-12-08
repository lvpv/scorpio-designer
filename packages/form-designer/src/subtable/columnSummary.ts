/**
 * 子表列汇总 · 页脚显示
 * schema：列 props.columnSummary = sum|avg|count|min|max|none
 */
import {
  aggregateColumn,
  normalizeAggregateKind,
  type AggregateKind,
} from '@scorpio/designer-core'
import type { FormFieldNode } from '@scorpio/designer-core'

export type { AggregateKind }

export const COLUMN_SUMMARY_OPTIONS: {
  value: AggregateKind
  label: string
}[] = [
  { value: 'none', label: '无' },
  { value: 'sum', label: '求和' },
  { value: 'avg', label: '平均' },
  { value: 'count', label: '计数' },
  { value: 'min', label: '最小' },
  { value: 'max', label: '最大' },
]

export function columnSummaryKind(col: FormFieldNode): AggregateKind {
  return normalizeAggregateKind(col.props?.columnSummary)
}

export function formatSummaryValue(
  n: number | null,
  kind: AggregateKind,
): string {
  if (kind === 'none' || n == null) return ''
  if (kind === 'count') return String(Math.round(n))
  if (Number.isInteger(n)) return String(n)
  return String(Math.round(n * 1000) / 1000)
}

export function summarizeColumn(
  rows: Record<string, unknown>[],
  col: FormFieldNode,
): { kind: AggregateKind; value: number | null; text: string } {
  const kind = columnSummaryKind(col)
  if (kind === 'none') return { kind, value: null, text: '' }
  const values = rows.map((r) => r?.[col.code])
  const value = aggregateColumn(values, kind)
  return { kind, value, text: formatSummaryValue(value, kind) }
}

export function anyColumnHasSummary(columns: FormFieldNode[]): boolean {
  return columns.some((c) => columnSummaryKind(c) !== 'none')
}
