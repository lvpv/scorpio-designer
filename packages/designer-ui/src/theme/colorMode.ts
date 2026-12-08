/**
 * 亮/暗色模式 · 对标 Ant darkAlgorithm 切换
 * 持久化 localStorage；写入 data-sd-theme + applyTheme
 */
import { createTheme, type ThemeAlgorithm } from './createTheme'
import {
  applyTheme,
  clearTheme,
  loadThemeOverrides,
  type ThemeOverrides,
} from './tokenCatalog'

export type ColorMode = 'light' | 'dark'

export const COLOR_MODE_STORAGE_KEY = 'scorpio.color-mode'

export function loadColorMode(): ColorMode {
  if (typeof localStorage === 'undefined') return 'light'
  try {
    const v = localStorage.getItem(COLOR_MODE_STORAGE_KEY)
    return v === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

export function saveColorMode(mode: ColorMode): void {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode)
  } catch {
    /* ignore */
  }
}

export function colorModeToAlgorithm(mode: ColorMode): ThemeAlgorithm {
  return mode === 'dark' ? 'dark' : 'default'
}

/**
 * 应用亮/暗色（叠加宿主/编辑器 token 覆盖）
 */
export function applyColorMode(
  mode: ColorMode,
  options: {
    el?: HTMLElement | null
    token?: ThemeOverrides
    /** 是否同时读 ThemeEditor 本地覆盖，默认 true */
    mergeSavedOverrides?: boolean
  } = {},
): void {
  const el =
    options.el ??
    (typeof document !== 'undefined' ? document.documentElement : null)
  if (!el) return

  const token: ThemeOverrides = {
    ...(options.mergeSavedOverrides === false ? {} : loadThemeOverrides()),
    ...(options.token ?? {}),
  }

  const theme = createTheme({
    algorithm: colorModeToAlgorithm(mode),
    token,
  })

  clearTheme(el)
  applyTheme(theme.overrides, el)
  el.dataset.sdTheme = mode
  if (typeof document !== 'undefined') {
    document.documentElement.style.colorScheme = mode === 'dark' ? 'dark' : 'light'
  }
  saveColorMode(mode)
}

export function toggleColorMode(
  current: ColorMode,
  options?: Parameters<typeof applyColorMode>[1],
): ColorMode {
  const next: ColorMode = current === 'dark' ? 'light' : 'dark'
  applyColorMode(next, options)
  return next
}
