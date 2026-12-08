/**
 * 评分控件预设 · 对标钉钉（图标子集 + 评分类别文案）
 */
import { hasIcon } from './icons/registry'

export type RateIconName =
  | 'star'
  | 'number'
  | 'heart'
  | 'thumbsUp'
  | 'flame'
  | 'smile'
  | 'zap'
  | 'flower'

export type RateCategory =
  | ''
  | 'satisfaction'
  | 'possibility'
  | 'agreement'
  | 'importance'
  | 'willingness'
  | 'conformity'

/** 钉钉式评分图标（左右近似对称；number 为数字模式） */
export const RATE_ICON_OPTIONS: ReadonlyArray<{
  value: RateIconName
  /** 选中填充色 */
  color: string
  /** 选择器展示用 SdIcon 名（number 用独立字形） */
  glyph: string
}> = [
  { value: 'star', color: '#FFA400', glyph: 'star' },
  { value: 'number', color: '#3370FF', glyph: 'rateNumber' },
  { value: 'heart', color: '#F54A45', glyph: 'heart' },
  { value: 'thumbsUp', color: '#FF8F1F', glyph: 'thumbsUp' },
  { value: 'flame', color: '#FF8F1F', glyph: 'flame' },
  { value: 'smile', color: '#FFC60A', glyph: 'smile' },
  { value: 'zap', color: '#3370FF', glyph: 'zap' },
  { value: 'flower', color: '#F54A45', glyph: 'flower' },
]

/** 评分类别下拉 */
export const RATE_CATEGORY_OPTIONS: ReadonlyArray<{
  value: RateCategory
  label: string
}> = [
  { value: '', label: '无' },
  { value: 'satisfaction', label: '满意度' },
  { value: 'possibility', label: '可能性' },
  { value: 'agreement', label: '认同度' },
  { value: 'importance', label: '重要性' },
  { value: 'willingness', label: '愿意度' },
  { value: 'conformity', label: '符合度' },
]

/** 各类别 1～5 档文案（钉钉常见五档） */
const CATEGORY_TEXTS: Record<Exclude<RateCategory, ''>, string[]> = {
  satisfaction: ['非常不满意', '不满意', '一般', '满意', '非常满意'],
  possibility: ['几乎不可能', '比较不可能', '一般', '比较可能', '非常可能'],
  agreement: ['非常不认同', '比较不认同', '一般', '比较认同', '非常认同'],
  importance: ['非常不重要', '比较不重要', '一般', '比较重要', '非常重要'],
  willingness: ['非常不愿意', '比较不愿意', '一般', '比较愿意', '非常愿意'],
  conformity: ['非常不符合', '比较不符合', '一般', '比较符合', '非常符合'],
}

export function defaultRateIconNames(): string[] {
  return RATE_ICON_OPTIONS.map((o) => o.value)
}

export function isRateIconName(name: string): name is RateIconName {
  return RATE_ICON_OPTIONS.some((o) => o.value === name)
}

export function normalizeRateIcon(name: unknown): RateIconName {
  const raw = String(name ?? 'star').trim()
  return isRateIconName(raw) ? raw : 'star'
}

/** 选择器 / 渲染用字形名 */
export function rateIconGlyph(name: unknown): string {
  const icon = normalizeRateIcon(name)
  const hit = RATE_ICON_OPTIONS.find((o) => o.value === icon)
  const glyph = hit?.glyph ?? 'star'
  return hasIcon(glyph) ? glyph : 'star'
}

export function rateIconColor(name: unknown): string {
  const icon = normalizeRateIcon(name)
  return (
    RATE_ICON_OPTIONS.find((o) => o.value === icon)?.color ?? '#FFA400'
  )
}

export function isRateNumberIcon(name: unknown): boolean {
  return normalizeRateIcon(name) === 'number'
}

export function normalizeRateCategory(raw: unknown): RateCategory {
  const v = String(raw ?? '').trim()
  if (!v) return ''
  return RATE_CATEGORY_OPTIONS.some((o) => o.value === v)
    ? (v as RateCategory)
    : ''
}

/**
 * 按当前分值取类别文案。
 * score≤0 返回空；档位按 ceil(score) 映射到五档（max≠5 时按比例）。
 */
export function rateCategoryText(
  category: unknown,
  score: number,
  max = 5,
): string {
  const key = normalizeRateCategory(category)
  if (!key) return ''
  const labels = CATEGORY_TEXTS[key]
  if (!labels?.length) return ''
  if (!Number.isFinite(score) || score <= 0) return ''
  const m = Number.isFinite(max) && max > 0 ? max : 5
  const level = Math.min(
    labels.length,
    Math.max(1, Math.ceil((score / m) * labels.length)),
  )
  return labels[level - 1] ?? ''
}

/** 属性面板：图标选择器候选（SdIcon 名列表） */
export function rateIconSelectNames(): string[] {
  return RATE_ICON_OPTIONS.map((o) => o.glyph).filter((n) => hasIcon(n))
}
