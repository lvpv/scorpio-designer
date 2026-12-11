/**
 * 单行文本「格式」→ 原生 input 行为 + 提交校验（对标氚云 format）
 */
export type InputFormat = 'text' | 'mobile' | 'tel' | 'email' | 'idCard'

/** 单行文本默认最大字数（设计器默认 + 未显式配置时的运行上限） */
export const INPUT_DEFAULT_MAXLENGTH = 255
/** 对齐库列 varchar(500)，设计器可配上限不得超过此值 */
export const INPUT_HARD_MAXLENGTH = 500

/** 多行文本默认最大字数（落 longtext，用业务上限防无界粘贴） */
export const TEXTAREA_DEFAULT_MAXLENGTH = 2000
/** 多行可配硬顶（仍远小于 longtext 上限） */
export const TEXTAREA_HARD_MAXLENGTH = 10000

export const INPUT_FORMAT_OPTIONS: { label: string; value: InputFormat }[] = [
  { label: '普通文本', value: 'text' },
  { label: '手机号', value: 'mobile' },
  { label: '电话', value: 'tel' },
  { label: '邮箱', value: 'email' },
  { label: '身份证', value: 'idCard' },
]

export function normalizeInputFormat(raw: unknown): InputFormat {
  const v = String(raw || 'text')
  if (
    v === 'mobile' ||
    v === 'tel' ||
    v === 'email' ||
    v === 'idCard' ||
    v === 'text'
  ) {
    return v
  }
  return 'text'
}

/** format → HTML input type */
export function inputTypeForFormat(format: InputFormat): string {
  switch (format) {
    case 'mobile':
    case 'tel':
      return 'tel'
    case 'email':
      return 'email'
    default:
      return 'text'
  }
}

/** format 默认最大长度（可被 props.maxlength 覆盖；普通文本用 INPUT_DEFAULT_MAXLENGTH） */
export function defaultMaxlengthForFormat(format: InputFormat): number {
  switch (format) {
    case 'mobile':
      return 11
    case 'idCard':
      return 18
    default:
      return INPUT_DEFAULT_MAXLENGTH
  }
}

/** 解析单行文本有效 maxlength：显式配置优先，再按 format，最后夹到 [1, HARD] */
export function resolveInputMaxlength(
  props: Record<string, unknown> | null | undefined,
  formatRaw?: unknown,
): number {
  const format = normalizeInputFormat(formatRaw ?? props?.format)
  const explicit = props?.maxlength ?? props?.maxLength
  let n: number
  if (explicit != null && explicit !== '') {
    n = Number(explicit)
  } else {
    n = defaultMaxlengthForFormat(format)
  }
  if (!Number.isFinite(n) || n < 1) n = INPUT_DEFAULT_MAXLENGTH
  return Math.min(INPUT_HARD_MAXLENGTH, Math.floor(n))
}

/** 提交/失焦：超长提示（输入过程另有截断，双保险避免落库丢失） */
export function validateInputMaxlength(
  value: unknown,
  props: Record<string, unknown> | null | undefined,
): string | null {
  if (value == null || value === '') return null
  const text = String(value)
  const max = resolveInputMaxlength(props, props?.format)
  if (text.length > max) return `最多输入 ${max} 个字符`
  return null
}

/** 解析多行文本有效 maxlength */
export function resolveTextareaMaxlength(
  props: Record<string, unknown> | null | undefined,
): number {
  const explicit = props?.maxlength ?? props?.maxLength
  let n: number
  if (explicit != null && explicit !== '') {
    n = Number(explicit)
  } else {
    n = TEXTAREA_DEFAULT_MAXLENGTH
  }
  if (!Number.isFinite(n) || n < 1) n = TEXTAREA_DEFAULT_MAXLENGTH
  return Math.min(TEXTAREA_HARD_MAXLENGTH, Math.floor(n))
}

export function validateTextareaMaxlength(
  value: unknown,
  props: Record<string, unknown> | null | undefined,
): string | null {
  if (value == null || value === '') return null
  const text = String(value)
  const max = resolveTextareaMaxlength(props)
  if (text.length > max) return `最多输入 ${max} 个字符`
  return null
}

/** 手机：1 开头 11 位 */
const RE_MOBILE = /^1\d{10}$/
/** 电话：数字 / 短横 / 空格 / 括号，7～20 位有效字符 */
const RE_TEL = /^[\d\s\-()]{7,20}$/
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** 身份证：15 或 18 位（末位可为 X） */
const RE_ID_CARD = /^(\d{15}|\d{17}[\dXx])$/

/**
 * 输入时按格式过滤非法字符（属性面板默认值 / 运行时输入共用）
 * - mobile：仅数字，最长 11
 * - idCard：数字 + 末位 X/x，最长 18
 * - tel：数字 / 空格 / - / ()
 * - email / text：不截断字符集（email 仍走 maxlength）
 */
export function sanitizeInputByFormat(
  value: unknown,
  formatRaw: unknown,
): string {
  const format = normalizeInputFormat(formatRaw)
  let text = value == null ? '' : String(value)
  switch (format) {
    case 'mobile': {
      text = text.replace(/\D/g, '')
      return text.slice(0, defaultMaxlengthForFormat('mobile') ?? 11)
    }
    case 'idCard': {
      text = text.replace(/[^\dXx]/g, '')
      /* X 只能在末位：输入过程中先允许，最终校验再拦 */
      return text.slice(0, defaultMaxlengthForFormat('idCard') ?? 18)
    }
    case 'tel':
      return text.replace(/[^\d\s\-()]/g, '')
    default:
      return text
  }
}

/**
 * 按格式校验已填值；空值交给 required。
 * 文案对标氚云（如手机：「请填写正确的电话号码」）
 */
export function validateInputByFormat(
  value: unknown,
  formatRaw: unknown,
): string | null {
  const format = normalizeInputFormat(formatRaw)
  if (format === 'text') return null
  const text = value == null ? '' : String(value).trim()
  if (!text) return null

  switch (format) {
    case 'mobile':
      return RE_MOBILE.test(text) ? null : '请填写正确的电话号码'
    case 'tel':
      return RE_TEL.test(text) && /\d{7,}/.test(text.replace(/\D/g, ''))
        ? null
        : '请填写正确的电话号码'
    case 'email':
      return RE_EMAIL.test(text) ? null : '请填写正确的邮箱地址'
    case 'idCard':
      return RE_ID_CARD.test(text) ? null : '请填写正确的身份证号'
    default:
      return null
  }
}
