/** 一行多列：占比预设与槽位同步（对齐氚云 PercentageBlock） */

export const COLUMN_RATIO_PRESETS = {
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
  4: [
    { value: '1-1-1-1', label: ['1/4', '1/4', '1/4', '1/4'], flex: [1, 1, 1, 1] },
  ],
}

export function normalizeColumnCount(value) {
  return Math.min(4, Math.max(2, Number(value) || 2))
}

export function ratioPresetsOf(columns) {
  return COLUMN_RATIO_PRESETS[normalizeColumnCount(columns)] || COLUMN_RATIO_PRESETS[2]
}

export function parseRatio(ratio, columns) {
  const count = normalizeColumnCount(columns)
  const presets = ratioPresetsOf(count)
  const found = presets.find(item => item.value === ratio) || presets[0]
  return found.flex.map((flex, index) => ({
    flex,
    width: `${100 / count}%`,
    key: `${found.value}-${index}`,
  }))
}

export function defaultRatio(columns) {
  return ratioPresetsOf(columns)[0].value
}

/**
 * 将 children（带 layout.col）展开为每列最多 1 项的槽数组。
 * @returns {import('vue').Ref | any[][]} 长度 = columns，每项为 [] 或 [field]
 */
export function childrenToSlots(children, columns) {
  const count = normalizeColumnCount(columns)
  const slots = Array.from({ length: count }, () => [])
  for (const child of children || []) {
    if (!child)
      continue
    const col = Math.min(count - 1, Math.max(0, Number(child.layout?.col) || 0))
    if (!slots[col].length)
      slots[col].push(child)
  }
  return slots
}

/** 槽数组压回 children（只保留每列第 0 项） */
export function slotsToChildren(slots) {
  const next = []
  ;(slots || []).forEach((slot, col) => {
    const field = slot?.[0]
    if (!field)
      return
    field.layout ||= { span: 24 }
    field.layout.span = 24
    field.layout.col = col
    next.push(field)
  })
  return next
}
