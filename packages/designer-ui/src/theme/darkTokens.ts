/**
 * 暗色算法令牌 · 对标 Ant Design darkAlgorithm
 * 面层级：elevated surface on dark layout；正文高对比、边框压低饱和
 */
import type { ThemeOverrides } from './tokenCatalog'

/** 暗色基座（可被 token / ThemeEditor 再覆盖） */
export const DARK_TOKEN_OVERRIDES: ThemeOverrides = {
  // neutrals
  'color-bg': '#141414',
  'color-fg': 'rgba(255, 255, 255, 0.88)',
  'color-label': 'rgba(255, 255, 255, 0.88)',
  'color-muted': 'rgba(255, 255, 255, 0.45)',
  /* 0.45：暗底上流水号/系统样例与输入占位仍可读（纯 0.3 过虚） */
  'color-placeholder': 'rgba(255, 255, 255, 0.45)',
  'color-disabled': 'rgba(255, 255, 255, 0.3)',
  'color-disabled-bg': 'rgba(255, 255, 255, 0.08)',
  'color-secondary': 'rgba(255, 255, 255, 0.65)',
  'color-icon': 'rgba(255, 255, 255, 0.88)',
  'color-border': '#424242',
  'color-border-strong': '#5a5a5a',
  'color-divider': '#303030',

  // brand soft on dark
  'color-primary': '#3c7eff',
  'color-primary-hover': '#5b91ff',
  'color-primary-active': '#245bdb',
  'color-primary-fg': '#ffffff',
  'color-primary-soft': 'rgba(60, 126, 255, 0.18)',
  'color-primary-soft-2': 'rgba(60, 126, 255, 0.28)',
  'color-ring': 'rgba(60, 126, 255, 0.35)',

  // status soft
  'color-danger': '#ff4d4f',
  'color-danger-hover': '#ff7875',
  'color-danger-soft': 'rgba(255, 77, 79, 0.16)',
  'color-success': '#49aa19',
  'color-success-soft': 'rgba(73, 170, 25, 0.16)',
  'color-warning': '#d89614',
  'color-warning-soft': 'rgba(216, 150, 20, 0.16)',
  'color-info': '#3c7eff',
  'color-info-soft': 'rgba(60, 126, 255, 0.16)',

  // surfaces (Ant dark: layout → container → elevated)
  'color-chrome': '#1f1f1f',
  'color-panel': '#1f1f1f',
  'color-surface': '#141414',
  'color-app': '#000000',
  'color-hover': 'rgba(255, 255, 255, 0.08)',
  'color-mask': 'rgba(0, 0, 0, 0.65)',
  'color-tooltip': 'rgba(0, 0, 0, 0.85)',
  'color-highlight': 'rgba(216, 150, 20, 0.35)',

  // canvas field
  'color-field-hover': 'rgba(60, 126, 255, 0.12)',
  'color-field-selected': 'rgba(60, 126, 255, 0.18)',
  'color-field-border': '#5b91ff',

  // fold
  'fold-bg': '#1f1f1f',
  'fold-border': '#424242',
  'fold-fg': 'rgba(255, 255, 255, 0.65)',

  // shadows (lighter rim on dark)
  'shadow-xs': '0 1px 2px rgba(0, 0, 0, 0.45)',
  'shadow-paper': '0 1px 3px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.06)',
  'shadow-panel': '0 0 0 1px rgba(255, 255, 255, 0.06)',
  'shadow-pop': '0 8px 24px rgba(0, 0, 0, 0.55), 0 0 0 1px rgba(255, 255, 255, 0.06)',
  'shadow-drag': '0 12px 32px rgba(0, 0, 0, 0.6)',
  'shadow-bar': '0 1px 0 rgba(255, 255, 255, 0.06)',
}
