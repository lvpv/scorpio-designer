/** 一行多列占比（与 form-designer columnLayout 同源逻辑，供运行态 SdColumn 使用） */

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
  return (
    COLUMN_RATIO_PRESETS[normalizeColumnCount(columns)] || COLUMN_RATIO_PRESETS[2]!
  )
}

export function parseRatioFlex(ratio: unknown, columns: number): number[] {
  const count = normalizeColumnCount(columns)
  const presets = ratioPresetsOf(count)
  const found = presets.find((item) => item.value === ratio) || presets[0]!
  return found.flex
}

export function gridTemplateFromRatio(ratio: unknown, columns: number): string {
  return parseRatioFlex(ratio, columns)
    .map((f) => `minmax(0, ${f}fr)`)
    .join(' ')
}
