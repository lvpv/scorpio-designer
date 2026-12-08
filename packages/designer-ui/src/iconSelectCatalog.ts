/**
 * 图标选择控件候选集（表单友好子集；宿主可通过 props.icons 覆盖）
 */
import { hasIcon, listBuiltinIcons, type BuiltinIconName } from './icons/registry'

/** 默认可选图标（存在于 registry 才收录） */
const PREFERRED: BuiltinIconName[] = [
  'star',
  'heart',
  'check',
  'info',
  'search',
  'mail',
  'phone',
  'users',
  'link',
  'calendar',
  'lock',
  'eye',
  'eyeOff',
  'palette',
  'pencil',
  'download',
  'upload',
  'plus',
  'minus',
  'trash',
  'copy',
  'save',
  'sun',
  'moon',
  'home',
  'settings',
  'bell',
  'flag',
  'bookmark',
  'tag',
  'imageUpload',
  'fileUpload',
  'location',
  'address',
  'form',
]

export function defaultIconSelectNames(): string[] {
  const preferred = PREFERRED.filter((n) => hasIcon(n))
  if (preferred.length) return preferred
  return listBuiltinIcons().slice(0, 40)
}

/** 解析 props.icons：string[] 或逗号分隔字符串 */
export function resolveIconSelectNames(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    const list = raw.map((x) => String(x || '').trim()).filter(Boolean)
    return list.length ? list.filter((n) => hasIcon(n)) : defaultIconSelectNames()
  }
  if (typeof raw === 'string' && raw.trim()) {
    const list = raw
      .split(/[,，\s]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    return list.length ? list.filter((n) => hasIcon(n)) : defaultIconSelectNames()
  }
  return defaultIconSelectNames()
}
