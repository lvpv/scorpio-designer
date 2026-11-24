/**
 * 宿主主题配置 · 对标 Ant Design ConfigProvider `theme`
 * 文档参考：https://ant.design/docs/react/customize-theme-cn
 *
 * Ant:
 *   <ConfigProvider theme={{ token: { colorPrimary }, algorithm, components, cssVar }}>
 *
 * Scorpio:
 *   const theme = createTheme({ token: { 'color-primary': '#1677ff', radius: '4px' } })
 *   applyTheme(theme.token, rootEl)
 *   // 或 <SdConfigProvider :theme="theme">…</SdConfigProvider>
 */
import {
  THEME_TOKEN_CATALOG,
  applyTheme,
  applyComponentTheme,
  clearTheme,
  clearComponentTheme,
  getDefaultTheme,
  themeToCss,
  type ThemeOverrides,
} from './tokenCatalog'
import { DARK_TOKEN_OVERRIDES } from './darkTokens'

/** 与 Ant `theme.token` 对应：Seed / Alias 级覆盖（本库用 catalog key） */
export type ThemeTokenMap = ThemeOverrides

/**
 * 与 Ant `theme.components.Button` 同层预留：按组件命名空间覆盖
 * 一期仅透传存储，组件读 `--sd-*` 全局即可；后续可挂组件级 CSS 变量
 */
export type ThemeComponentOverrides = Record<string, ThemeOverrides>

/** 对标 Ant defaultAlgorithm / darkAlgorithm / compactAlgorithm */
export type ThemeAlgorithm = 'default' | 'dark' | 'compact'

export interface ThemeConfig {
  /** Seed / Alias 覆盖（对标 Ant theme.token） */
  token?: ThemeTokenMap
  /**
   * 算法（对标 Ant theme.algorithm）
   * 可组合，如 `['dark', 'compact']`
   */
  algorithm?: ThemeAlgorithm | ThemeAlgorithm[]
  /**
   * 组件级覆盖（对标 Ant theme.components）
   * 落地为 `--sd-comp-{Name}-{catalogKey}`，如 Button → `--sd-comp-Button-color-primary`
   */
  components?: ThemeComponentOverrides
  /**
   * 是否以 CSS 变量形式落到 DOM（对标 Ant theme.cssVar）
   * 默认 true —— Scorpio 主题始终走 --sd-*
   */
  cssVar?: boolean | { key?: string }
}

export interface ResolvedTheme {
  token: Record<string, string>
  overrides: ThemeOverrides
  components?: ThemeComponentOverrides
  algorithm: ThemeAlgorithm[]
  cssVar: boolean
  /** 合并后的可粘贴 CSS */
  toCss: (selector?: string) => string
  /** 写入目标元素 */
  apply: (el?: HTMLElement | null) => void
  /** 清除内联变量 */
  clear: (el?: HTMLElement | null) => void
}

const COMPACT_OVERRIDES: ThemeOverrides = {
  'control-height': '28px',
  'control-height-sm': '24px',
  'control-height-lg': '32px',
  'field-height': '28px',
  'font-size': '12px',
  'space-3': '8px',
  'sheet-gap': '6px',
}

function normalizeAlgorithm(
  algorithm: ThemeConfig['algorithm'],
): ThemeAlgorithm[] {
  if (!algorithm) return ['default']
  return Array.isArray(algorithm) ? algorithm : [algorithm]
}

/**
 * 创建主题对象（对标 Ant `theme` / `getDesignToken` 入口）
 * 合并顺序：default → dark → compact → token（与 Ant 算法叠加一致）
 */
export function createTheme(config: ThemeConfig = {}): ResolvedTheme {
  const algorithms = normalizeAlgorithm(config.algorithm)
  const base = getDefaultTheme()
  const merged: Record<string, string> = { ...base }

  if (algorithms.includes('dark')) {
    Object.assign(merged, DARK_TOKEN_OVERRIDES)
  }
  if (algorithms.includes('compact')) {
    Object.assign(merged, COMPACT_OVERRIDES)
  }
  if (config.token) {
    for (const [k, v] of Object.entries(config.token)) {
      if (v != null && v !== '') merged[k] = v
    }
  }

  const overrides: ThemeOverrides = {}
  for (const t of THEME_TOKEN_CATALOG) {
    if (merged[t.key] !== t.default) overrides[t.key] = merged[t.key]
  }

  const cssVar = config.cssVar !== false

  return {
    token: merged,
    overrides,
    components: config.components,
    algorithm: algorithms,
    cssVar,
    toCss: (selector = ':root') => themeToCss(overrides, selector),
    apply: (el) => {
      if (!cssVar) return
      const root =
        el ??
        (typeof document !== 'undefined' ? document.documentElement : null)
      clearTheme(root)
      applyTheme(overrides, root)
      applyComponentTheme(config.components, root)
      if (root) {
        root.dataset.sdTheme = algorithms.includes('dark') ? 'dark' : 'light'
      }
    },
    clear: (el) => {
      clearTheme(el)
      clearComponentTheme(el)
    },
  }
}

/** 从已解析主题取单个 token（对标 Ant theme.useToken()） */
export function getThemeToken(
  theme: ResolvedTheme | ThemeOverrides,
  key: string,
): string | undefined {
  if ('token' in theme && theme.token) return theme.token[key]
  return (theme as ThemeOverrides)[key as keyof ThemeOverrides]
}
