/** 一行多列：占比预设与槽位同步（对标验证仓 columnLayout.js） */

import type { FormFieldNode } from '@scorpio/designer-core'

export const COLUMN_RATIO_PRESETS: Record<
  number,
  { value: string; label: string[]; flex: number[] }[]
> = {
  2: [
    { value: '1-1', label: ['1/2', '1/2'], flex: [1, 1] },
    { value: '1-2', label: ['1/3', '2/3'], flex: [1, 2] },
    { value: '2-1', label: ['2/3', '1/3'], flex: [2, 1] },
    { value: '1-3', label: ['1/4', '3/4'], flex: [1, 3] },
    { value: '3-1', label: ['3/4', '1/4'], flex: [3, 1] },
  ],
  3: [
    { value: '1-1-1', label: ['1/3', '1/3', '1/3'], flex: [1, 1, 1] },
    { value: '1-1-2', label: ['1/4', '1/4', '1/2'], flex: [1, 1, 2] },
    { value: '1-2-1', label: ['1/4', '1/2', '1/4'], flex: [1, 2, 1] },
    { value: '2-1-1', label: ['1/2', '1/4', '1/4'], flex: [2, 1, 1] },
  ],
  4: [{ value: '1-1-1-1', label: ['1/4', '1/4', '1/4', '1/4'], flex: [1, 1, 1, 1] }],
}

export function normalizeColumnCount(value: unknown): number {
  return Math.min(4, Math.max(2, Number(value) || 2))
}

export function ratioPresetsOf(columns: number) {
  return COLUMN_RATIO_PRESETS[normalizeColumnCount(columns)] || COLUMN_RATIO_PRESETS[2]!
}

export function parseRatio(ratio: unknown, columns: number) {
  const count = normalizeColumnCount(columns)
  const presets = ratioPresetsOf(count)
  const found = presets.find((item) => item.value === ratio) || presets[0]!
  return found.flex.map((flex, index) => ({
    flex,
    width: `${100 / count}%`,
    key: `${found.value}-${index}`,
  }))
}

export function defaultRatio(columns: number): string {
  return ratioPresetsOf(columns)[0]!.value
}

/** children（带 layout.col）→ 每列最多 1 项的槽数组 */
export function childrenToSlots(
  children: FormFieldNode[] | undefined,
  columns: unknown,
): FormFieldNode[][] {
  const count = normalizeColumnCount(columns)
  const slots: FormFieldNode[][] = Array.from({ length: count }, () => [])
  for (const child of children || []) {
    if (!child) continue
    const col = Math.min(
      count - 1,
      Math.max(0, Number(child.layout?.col) || 0),
    )
    if (!slots[col]!.length) slots[col]!.push(child)
  }
  return slots
}

/** 槽数组压回 children（只保留每列第 0 项，写回 layout.col） */
export function slotsToChildren(slots: FormFieldNode[][]): FormFieldNode[] {
  const next: FormFieldNode[] = []
  ;(slots || []).forEach((slot, col) => {
    const field = slot?.[0]
    if (!field) return
    next.push({
      ...field,
      layout: { ...(field.layout || {}), span: 24, col },
    })
  })
  return next
}
