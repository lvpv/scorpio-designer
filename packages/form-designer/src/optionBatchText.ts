/**
 * 选项批量编辑文本编解码。
 *
 * 标签≠值时分隔符选用「 → 」（U+2192，两侧空格）：
 * - 中文选项文案极少含「 → 」
 * - 比逗号/冒号更不易与内容冲突
 * - 解析只按「第一次」出现切开，标签内偶发箭头仍尽量保留
 * 另兼容 Tab 分隔（便于从表格粘贴）。
 */

import { presetColorAt } from '@scorpio/ui'

export type OptionBatchRow = { label: string; value: string; color?: string }

/** 主分隔符：标签 → 值 */
export const OPTION_LABEL_VALUE_SEP = ' → '

export function serializeOptionBatch(
  rows: OptionBatchRow[],
  labelEqualsValue: boolean,
): string {
  return rows
    .map((row) => {
      const label = String(row.label ?? '').trimEnd()
      const value = String(row.value ?? '').trimEnd()
      if (labelEqualsValue) return label
      if (!label && !value) return ''
      return `${label}${OPTION_LABEL_VALUE_SEP}${value}`
    })
    .join('\n')
}

export function parseOptionBatch(
  text: string,
  labelEqualsValue: boolean,
  colorful = false,
): OptionBatchRow[] {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    /* 批量编辑忽略空行 */
    .filter((l) => l.trim() !== '')

  return lines.map((line, index) => {
    const color = colorful ? presetColorAt(index) : undefined
    if (labelEqualsValue) {
      const t = line.trim()
      return { label: t, value: t, color }
    }
    const { label, value } = splitLabelValue(line)
    return {
      label,
      value: value === '' ? label : value,
      color,
    }
  })
}

/**
 * 按 value（空则 label）去重，保留首次出现。
 * 对标氚云：重复项只留一份。
 */
export function dedupeOptionRows<T extends { label: string; value: string }>(
  rows: T[],
): { rows: T[]; removed: number } {
  const seen = new Set<string>()
  const out: T[] = []
  let removed = 0
  for (const row of rows) {
    const key = String(row.value ?? '').trim() || String(row.label ?? '').trim()
    const k = key === '' ? '\0empty' : key
    if (seen.has(k)) {
      removed += 1
      continue
    }
    seen.add(k)
    out.push(row)
  }
  return { rows: out, removed }
}

function splitLabelValue(line: string): { label: string; value: string } {
  const arrowIdx = line.indexOf(OPTION_LABEL_VALUE_SEP)
  if (arrowIdx >= 0) {
    return {
      label: line.slice(0, arrowIdx).trim(),
      value: line.slice(arrowIdx + OPTION_LABEL_VALUE_SEP.length).trim(),
    }
  }
  const tabIdx = line.indexOf('\t')
  if (tabIdx >= 0) {
    return {
      label: line.slice(0, tabIdx).trim(),
      value: line.slice(tabIdx + 1).trim(),
    }
  }
  /* 无分隔符：整行既是标签也是值 */
  const t = line.trim()
  return { label: t, value: t }
}
