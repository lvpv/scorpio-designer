/**
 * 流水号规则 · 对标氚云多段组合（日期 / 自增 / 固定字符 / 表单控件）
 * 真号由宿主在新增提交时生成；此处只做归一与设计态预览。
 */

export type SeqDateFormat = 'yyyyMMdd' | 'yyyyMM' | 'yyyy'
export type SeqResetBy = 'day' | 'month' | 'year' | 'never'
export type SeqSegmentKind = 'date' | 'seq' | 'fixed' | 'field'

export type SeqSegment = {
  id: string
  kind: SeqSegmentKind
  /** kind=date */
  dateFormat?: SeqDateFormat
  /** kind=seq */
  digits?: number
  resetBy?: SeqResetBy
  /** kind=fixed · 氚云单项最多 4 字符 */
  value?: string
  /** kind=field · 主表字段 code */
  fieldCode?: string
}

export type SeqPreviewPart = {
  id: string
  kind: SeqSegmentKind
  label: string
  text: string
  color: string
  tag: string
}

export const SEQ_SEGMENT_COLORS: Record<SeqSegmentKind, string> = {
  fixed: '#FF8F1F',
  date: '#3370FF',
  seq: '#00B42A',
  field: '#722ED1',
}

export const SEQ_DATE_FORMAT_OPTIONS: ReadonlyArray<{
  value: SeqDateFormat
  label: string
}> = [
  { value: 'yyyyMMdd', label: '年月日' },
  { value: 'yyyyMM', label: '年月' },
  { value: 'yyyy', label: '年' },
]

export const SEQ_RESET_OPTIONS: ReadonlyArray<{
  value: SeqResetBy
  label: string
}> = [
  { value: 'never', label: '不重置' },
  { value: 'year', label: '按年重置' },
  { value: 'month', label: '按月重置' },
  { value: 'day', label: '按日重置' },
]

export const SEQ_DIGITS_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const

let seqIdSeq = 0
export function createSeqSegmentId(): string {
  seqIdSeq += 1
  return `seg_${Date.now().toString(36)}_${seqIdSeq}`
}

/** 按提交日期格式过滤可用重置周期（氚云规则） */
export function seqResetOptionsFor(
  dateFormat: SeqDateFormat | 'none' | null | undefined,
): ReadonlyArray<{ value: SeqResetBy; label: string }> {
  if (!dateFormat || dateFormat === 'none') {
    return SEQ_RESET_OPTIONS.filter((o) => o.value === 'never')
  }
  if (dateFormat === 'yyyy') {
    return SEQ_RESET_OPTIONS.filter(
      (o) => o.value === 'never' || o.value === 'year',
    )
  }
  if (dateFormat === 'yyyyMM') {
    return SEQ_RESET_OPTIONS.filter((o) => o.value !== 'day')
  }
  return SEQ_RESET_OPTIONS
}

export function normalizeSeqDateFormat(raw: unknown): SeqDateFormat {
  const v = String(raw ?? 'yyyyMMdd')
  if (v === 'yyyyMM' || v === 'yyyy' || v === 'yyyyMMdd') return v
  return 'yyyyMMdd'
}

export function normalizeSeqDigits(raw: unknown): number {
  const n = Number(raw)
  if (!Number.isFinite(n)) return 4
  return Math.min(8, Math.max(1, Math.floor(n)))
}

export function normalizeSeqResetBy(
  raw: unknown,
  dateFormat?: SeqDateFormat | 'none' | null,
): SeqResetBy {
  const allowed = new Set(seqResetOptionsFor(dateFormat).map((o) => o.value))
  const v = String(raw ?? 'day') as SeqResetBy
  if (allowed.has(v)) return v
  return 'never'
}

export function defaultSeqSegments(): SeqSegment[] {
  return [
    {
      id: createSeqSegmentId(),
      kind: 'date',
      dateFormat: 'yyyyMMdd',
    },
    {
      id: createSeqSegmentId(),
      kind: 'seq',
      digits: 4,
      resetBy: 'day',
    },
  ]
}

function normalizeOneSegment(raw: unknown): SeqSegment | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const kind = String(o.kind || o.type || '') as SeqSegmentKind
  const id = String(o.id || '').trim() || createSeqSegmentId()
  if (kind === 'date') {
    return {
      id,
      kind: 'date',
      dateFormat: normalizeSeqDateFormat(o.dateFormat ?? o.format),
    }
  }
  if (kind === 'seq') {
    const dateHint = normalizeSeqDateFormat(
      (o as { _dateHint?: unknown })._dateHint,
    )
    return {
      id,
      kind: 'seq',
      digits: normalizeSeqDigits(o.digits),
      resetBy: normalizeSeqResetBy(o.resetBy, dateHint),
    }
  }
  if (kind === 'fixed') {
    return {
      id,
      kind: 'fixed',
      value: String(o.value ?? '').slice(0, 4),
    }
  }
  if (kind === 'field') {
    return {
      id,
      kind: 'field',
      fieldCode: String(o.fieldCode ?? o.code ?? '').trim(),
    }
  }
  return null
}

/**
 * 归一 segments；兼容旧 props：dateFormat / digits / resetBy / prefix
 */
export function normalizeSeqSegments(
  raw: unknown,
  legacy?: {
    dateFormat?: unknown
    digits?: unknown
    resetBy?: unknown
    prefix?: unknown
  },
): SeqSegment[] {
  if (Array.isArray(raw) && raw.length) {
    const list = raw
      .map((x) => normalizeOneSegment(x))
      .filter((x): x is SeqSegment => Boolean(x))
    return ensureSeqSegment(list)
  }

  const segs: SeqSegment[] = []
  const prefix = String(legacy?.prefix ?? '').trim().slice(0, 4)
  if (prefix) {
    segs.push({ id: createSeqSegmentId(), kind: 'fixed', value: prefix })
  }
  const dfRaw = String(legacy?.dateFormat ?? 'yyyyMMdd')
  if (dfRaw && dfRaw !== 'none') {
    segs.push({
      id: createSeqSegmentId(),
      kind: 'date',
      dateFormat: normalizeSeqDateFormat(dfRaw),
    })
  }
  const dateFmt = segs.find((s) => s.kind === 'date')?.dateFormat ?? null
  segs.push({
    id: createSeqSegmentId(),
    kind: 'seq',
    digits: normalizeSeqDigits(legacy?.digits),
    resetBy: normalizeSeqResetBy(legacy?.resetBy, dateFmt),
  })
  return ensureSeqSegment(segs)
}

/** 保证有且仅有一个 seq；日期最多一个 */
export function ensureSeqSegment(list: SeqSegment[]): SeqSegment[] {
  const out: SeqSegment[] = []
  let sawDate = false
  let sawSeq = false
  for (const s of list) {
    if (s.kind === 'date') {
      if (sawDate) continue
      sawDate = true
      out.push(s)
      continue
    }
    if (s.kind === 'seq') {
      if (sawSeq) continue
      sawSeq = true
      const dateFmt = out.find((x) => x.kind === 'date')?.dateFormat ?? null
      out.push({
        ...s,
        digits: normalizeSeqDigits(s.digits),
        resetBy: normalizeSeqResetBy(s.resetBy, dateFmt),
      })
      continue
    }
    out.push(s)
  }
  if (!sawSeq) {
    const dateFmt = out.find((x) => x.kind === 'date')?.dateFormat ?? null
    out.push({
      id: createSeqSegmentId(),
      kind: 'seq',
      digits: 4,
      resetBy: normalizeSeqResetBy('day', dateFmt),
    })
  }
  return out
}

function formatDatePart(format: SeqDateFormat, at: Date): string {
  const y = at.getFullYear()
  const m = String(at.getMonth() + 1).padStart(2, '0')
  const d = String(at.getDate()).padStart(2, '0')
  if (format === 'yyyy') return `${y}`
  if (format === 'yyyyMM') return `${y}${m}`
  return `${y}${m}${d}`
}

/** 重置周期键（预览用） */
export function seqResetPeriodKey(
  segments: SeqSegment[],
  at: Date = new Date(),
): string {
  const dateSeg = segments.find((s) => s.kind === 'date')
  const seqSeg = segments.find((s) => s.kind === 'seq')
  const reset = seqSeg?.resetBy ?? 'never'
  if (reset === 'never' || !dateSeg) return '—'
  const y = at.getFullYear()
  const m = String(at.getMonth() + 1).padStart(2, '0')
  const d = String(at.getDate()).padStart(2, '0')
  if (reset === 'year') return `${y}`
  if (reset === 'month') return `${y}${m}`
  return `${y}${m}${d}`
}

export function buildSeqPreview(options: {
  segments: SeqSegment[]
  sampleSeq?: number
  at?: Date
  /** fieldCode → 预览文案 */
  fieldValues?: Record<string, string>
  fieldLabels?: Record<string, string>
}): {
  parts: SeqPreviewPart[]
  text: string
  length: number
  sampleSeq: number
  resetPeriod: string
  formatTags: string
} {
  const at = options.at ?? new Date()
  const sampleSeq = Math.max(1, Number(options.sampleSeq) || 1)
  const segments = ensureSeqSegment(options.segments)
  const parts: SeqPreviewPart[] = []

  for (const s of segments) {
    const color = SEQ_SEGMENT_COLORS[s.kind]
    if (s.kind === 'fixed') {
      const text = String(s.value || '')
      parts.push({
        id: s.id,
        kind: 'fixed',
        label: '固定值',
        text,
        color,
        tag: `FIXED:${text || '∅'}`,
      })
      continue
    }
    if (s.kind === 'date') {
      const fmt = normalizeSeqDateFormat(s.dateFormat)
      const text = formatDatePart(fmt, at)
      parts.push({
        id: s.id,
        kind: 'date',
        label: '日期',
        text,
        color,
        tag: `DATE:${fmt}`,
      })
      continue
    }
    if (s.kind === 'seq') {
      const digits = normalizeSeqDigits(s.digits)
      const text = String(sampleSeq).padStart(digits, '0')
      parts.push({
        id: s.id,
        kind: 'seq',
        label: '流水号',
        text,
        color,
        tag: `SEQ:${digits}`,
      })
      continue
    }
    if (s.kind === 'field') {
      const code = String(s.fieldCode || '')
      const label = options.fieldLabels?.[code] || code || '字段'
      const text =
        (code && options.fieldValues?.[code]) ||
        (code ? `{${label}}` : '{字段}')
      parts.push({
        id: s.id,
        kind: 'field',
        label: '表单控件',
        text,
        color,
        tag: `FIELD:${code || '?'}`,
      })
    }
  }

  const text = parts.map((p) => p.text).join('')
  return {
    parts,
    text,
    length: text.length,
    sampleSeq,
    resetPeriod: seqResetPeriodKey(segments, at),
    formatTags: parts.map((p) => `[${p.tag}]`).join(' '),
  }
}

/**
 * field 段取值标量（设计预览 / 与后端 AppFormSeqNoService.scalarText 对齐）
 * - 人员/部门：name → label → id
 * - 地址：region 拼接 + detail
 * - 数组：逗号拼接
 */
export function stringifySeqFieldValue(raw: unknown): string {
  if (raw == null) return ''
  if (Array.isArray(raw)) {
    return raw.map(stringifySeqFieldValue).filter(Boolean).join(',')
  }
  if (typeof raw === 'object') {
    const o = raw as Record<string, unknown>
    if ('region' in o || 'detail' in o) {
      const region = Array.isArray(o.region)
        ? o.region.map(stringifySeqFieldValue).join('')
        : stringifySeqFieldValue(o.region)
      const detail = o.detail != null ? String(o.detail).trim() : ''
      return `${region}${detail}`
    }
    const name = o.name != null ? String(o.name).trim() : ''
    if (name) return name
    const label = o.label != null ? String(o.label).trim() : ''
    if (label) return label
    const id = o.id != null ? String(o.id).trim() : ''
    return id
  }
  return String(raw).trim()
}

/** @deprecated 兼容旧调用 */
export function previewSeqNo(props: {
  dateFormat?: unknown
  digits?: unknown
  prefix?: unknown
  segments?: unknown
  sampleSeq?: number
  at?: Date
} = {}): string {
  const segments = normalizeSeqSegments(props.segments, props)
  return buildSeqPreview({
    segments,
    sampleSeq: props.sampleSeq,
    at: props.at,
  }).text
}

/** 系统字段 type 集合（单例） */
export const SYSTEM_FIELD_TYPES = [
  'seqNo',
  'createdBy',
  'ownerDept',
  'createdTime',
  'modifiedTime',
] as const

export type SystemFieldType = (typeof SYSTEM_FIELD_TYPES)[number]

export function isSystemFieldType(type: string): type is SystemFieldType {
  return (SYSTEM_FIELD_TYPES as readonly string[]).includes(type)
}

export function systemValueKey(type: string, systemKey?: unknown): string {
  if (isSystemFieldType(type)) return type
  if (type === 'system') {
    const k = String(systemKey ?? 'createdTime')
    if (k === 'createdAt') return 'createdTime'
    if (k === 'updatedAt') return 'modifiedTime'
    return k || 'createdTime'
  }
  return type
}
