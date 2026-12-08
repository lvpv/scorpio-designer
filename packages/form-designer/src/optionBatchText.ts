/**
 * 选项批量编辑文本编解码。
 *
 * 标签≠值时分隔符（按优先级取第一次出现）：
 * 1. 「 → 」（U+2192，两侧空格可宽可窄）
 * 2. Tab（表格粘贴）
 * 3. 连续两个及以上空格（如「选项5  5」）
 *
 * 无分隔符时不再把整行同时当作标签和值（避免存成「选项5  5 → 选项5  5」）。
 */

import { presetColorAt } from '@scorpio/designer-ui'

export type OptionBatchRow = { label: string; value: string; color?: string }

/** 主分隔符：标签 → 值（序列化固定用这个） */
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
    const { label, value, hasSep } = splitLabelValue(line)
    return {
      label,
      /* 无分隔符时不回退成 label=value，交给校验拦下 */
      value: hasSep ? value : '',
      color,
    }
  })
}

export type OptionBatchValidateIssue = {
  /** 1-based 行号 */
  line: number
  message: string
}

/**
 * 标签≠值批量编辑校验：非空行必须含分隔符，且两侧均非空。
 * 标签=值模式不做格式校验。
 */
export function validateOptionBatch(
  text: string,
  labelEqualsValue: boolean,
): OptionBatchValidateIssue[] {
  if (labelEqualsValue) return []
  const issues: OptionBatchValidateIssue[] = []
  const lines = String(text || '').split(/\r?\n/)
  lines.forEach((raw, i) => {
    const line = raw.trimEnd()
    if (line.trim() === '') return
    const lineNo = i + 1
    const { label, value, hasSep } = splitLabelValue(line)
    if (!hasSep) {
      issues.push({
        line: lineNo,
        message: `第 ${lineNo} 行缺少分隔符（请用「${OPTION_LABEL_VALUE_SEP.trim()}」、Tab 或两个及以上空格）`,
      })
      return
    }
    if (!label) {
      issues.push({
        line: lineNo,
        message: `第 ${lineNo} 行标签不能为空`,
      })
    }
    if (!value) {
      issues.push({
        line: lineNo,
        message: `第 ${lineNo} 行值不能为空`,
      })
    }
  })
  return issues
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

function splitLabelValue(line: string): {
  label: string
  value: string
  hasSep: boolean
} {
  /* 每次新建正则，避免 /g 或复用 lastIndex 干扰 */
  const arrow = line.match(/\s*→\s*/)
  if (arrow && arrow.index != null) {
    return {
      label: line.slice(0, arrow.index).trim(),
      value: line.slice(arrow.index + arrow[0].length).trim(),
      hasSep: true,
    }
  }
  const tabIdx = line.indexOf('\t')
  if (tabIdx >= 0) {
    return {
      label: line.slice(0, tabIdx).trim(),
      value: line.slice(tabIdx + 1).trim(),
      hasSep: true,
    }
  }
  /* 连续 ≥2 空格：如「选项5  5」→ 标签/值 */
  const spaces = line.match(/ {2,}/)
  if (spaces && spaces.index != null) {
    return {
      label: line.slice(0, spaces.index).trim(),
      value: line.slice(spaces.index + spaces[0].length).trim(),
      hasSep: true,
    }
  }
  return { label: line.trim(), value: '', hasSep: false }
}
