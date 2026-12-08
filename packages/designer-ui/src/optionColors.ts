/**
 * 氚云彩色选项 / 颜色控件预设色板（末位为自定义，不在此列表）
 * 浅色行对标氚云运行态实测（如 #FFDFDF / #FFEDCC），避免过饱和发糙
 */
export const OPTION_COLOR_PRESETS: string[] = [
  '#FFDFDF',
  '#FFEDCC',
  '#FFF6CC',
  '#ECF7CF',
  '#D9F5F5',
  '#D6E9FF',
  '#E0E4F5',
  '#F0DDF5',
  '#FADDE8',
  '#EEEEEE',
  '#FF5722',
  '#FF9800',
  '#FFC107',
  '#4CAF50',
  '#00BCD4',
  '#2196F3',
  '#3F51B5',
  '#9C27B0',
  '#E91E63',
]

export function normalizeOptionColor(raw: unknown): string {
  const s = String(raw || '').trim()
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(s))
    return s.length === 4
      ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`.toUpperCase()
      : s.toUpperCase()
  return ''
}

export function isPresetOptionColor(color: string): boolean {
  const n = normalizeOptionColor(color)
  return OPTION_COLOR_PRESETS.some((c) => c.toUpperCase() === n)
}

/** 按序号循环取预设色 */
export function presetColorAt(index: number): string {
  const list = OPTION_COLOR_PRESETS
  if (!list.length) return '#2D7BFF'
  return list[((index % list.length) + list.length) % list.length]!
}

/**
 * 氚云 color-tag 字色：沿底色色相压暗（非纯黑）。
 * 实测例：#FFDFDF → rgb(64,22,22)；纯黑会在浅底上显「硬」。
 */
export function optionTagTextColor(bg: unknown): string {
  const n = normalizeOptionColor(bg)
  if (!/^#[0-9A-F]{6}$/.test(n)) return '#1f1f1f'
  const r = Number.parseInt(n.slice(1, 3), 16)
  const g = Number.parseInt(n.slice(3, 5), 16)
  const b = Number.parseInt(n.slice(5, 7), 16)
  const tr = Math.min(255, Math.round(r * 0.25))
  const tg = Math.min(255, Math.round(g * 0.16))
  const tb = Math.min(255, Math.round(b * 0.1))
  const hex = (v: number) => v.toString(16).padStart(2, '0')
  return `#${hex(tr)}${hex(tg)}${hex(tb)}`.toUpperCase()
}
