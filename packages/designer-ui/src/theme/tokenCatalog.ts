/**
 * 主题令牌目录（机器可读）
 * - CSS 实现：styles/tokens.css 的 --sd-*
 * - 宿主覆盖：在设计器根节点或 :root 写同名变量
 * - ThemeEditor（类 Ant Theme Editor）：读本目录生成表单，再 applyTheme()
 * - 角色模型参考：https://ant.design/design.md（本地副本 reference/antd-design.md）
 *   默认 hex 仍偏氚云/飞书蓝，不照搬 Ant #1677FF
 */

export type ThemeTokenCategory =
  | 'color.brand'
  | 'color.neutral'
  | 'color.status'
  | 'color.surface'
  | 'color.field'
  | 'typography'
  | 'radius'
  | 'space'
  | 'control'
  | 'shadow'
  | 'motion'

export type ThemeTokenType = 'color' | 'size' | 'font' | 'shadow' | 'easing' | 'number' | 'string'

export interface ThemeTokenDef {
  /** 不含 -- 的短名，如 color-primary */
  key: string
  /** 完整 CSS 变量名 */
  cssVar: `--sd-${string}`
  category: ThemeTokenCategory
  type: ThemeTokenType
  /** 默认值（与 tokens.css 保持一致） */
  default: string
  /** 主题面板展示名 */
  label: string
  /** 面板分组标题用 */
  group: string
}

/** 可进「自定义主题面板」的令牌全集（控件样式禁止绕过这些变量写死） */
export const THEME_TOKEN_CATALOG: readonly ThemeTokenDef[] = [
  // brand
  { key: 'color-primary', cssVar: '--sd-color-primary', category: 'color.brand', type: 'color', default: '#107fff', label: '主色', group: '品牌色' },
  { key: 'color-primary-hover', cssVar: '--sd-color-primary-hover', category: 'color.brand', type: 'color', default: '#4e83fd', label: '主色悬停', group: '品牌色' },
  { key: 'color-primary-active', cssVar: '--sd-color-primary-active', category: 'color.brand', type: 'color', default: '#245bdb', label: '主色按下', group: '品牌色' },
  { key: 'color-primary-fg', cssVar: '--sd-color-primary-fg', category: 'color.brand', type: 'color', default: '#ffffff', label: '主色前景', group: '品牌色' },
  { key: 'color-primary-soft', cssVar: '--sd-color-primary-soft', category: 'color.brand', type: 'color', default: '#eef3ff', label: '主色浅底', group: '品牌色' },
  { key: 'color-primary-soft-2', cssVar: '--sd-color-primary-soft-2', category: 'color.brand', type: 'color', default: '#dce6ff', label: '主色浅底 2', group: '品牌色' },
  { key: 'color-ring', cssVar: '--sd-color-ring', category: 'color.brand', type: 'color', default: 'rgba(51, 112, 255, 0.22)', label: '焦点光晕', group: '品牌色' },

  // neutral
  { key: 'color-bg', cssVar: '--sd-color-bg', category: 'color.neutral', type: 'color', default: '#ffffff', label: '背景', group: '中性色' },
  { key: 'color-fg', cssVar: '--sd-color-fg', category: 'color.neutral', type: 'color', default: '#1f2329', label: '正文', group: '中性色' },
  { key: 'color-label', cssVar: '--sd-color-label', category: 'color.neutral', type: 'color', default: '#000000', label: '字段标签', group: '中性色' },
  { key: 'color-muted', cssVar: '--sd-color-muted', category: 'color.neutral', type: 'color', default: '#8f959e', label: '次要文字', group: '中性色' },
  { key: 'color-placeholder', cssVar: '--sd-color-placeholder', category: 'color.neutral', type: 'color', default: '#c0c4cc', label: '占位文字', group: '中性色' },
  { key: 'color-disabled', cssVar: '--sd-color-disabled', category: 'color.neutral', type: 'color', default: '#bfbfbf', label: '禁用文字', group: '中性色' },
  { key: 'color-disabled-bg', cssVar: '--sd-color-disabled-bg', category: 'color.neutral', type: 'color', default: '#f3f5f8', label: '禁用/只读底', group: '中性色' },
  { key: 'color-secondary', cssVar: '--sd-color-secondary', category: 'color.neutral', type: 'color', default: '#646a73', label: '辅助文字', group: '中性色' },
  { key: 'color-border', cssVar: '--sd-color-border', category: 'color.neutral', type: 'color', default: '#dee0e3', label: '边框', group: '中性色' },
  { key: 'color-border-strong', cssVar: '--sd-color-border-strong', category: 'color.neutral', type: 'color', default: '#c0c4cc', label: '强边框', group: '中性色' },
  { key: 'color-divider', cssVar: '--sd-color-divider', category: 'color.neutral', type: 'color', default: '#eff0f1', label: '分割线', group: '中性色' },

  // status
  { key: 'color-danger', cssVar: '--sd-color-danger', category: 'color.status', type: 'color', default: '#ff5f5f', label: '危险', group: '状态色' },
  { key: 'color-danger-hover', cssVar: '--sd-color-danger-hover', category: 'color.status', type: 'color', default: '#e43b36', label: '危险悬停', group: '状态色' },
  { key: 'color-danger-soft', cssVar: '--sd-color-danger-soft', category: 'color.status', type: 'color', default: '#fff1f0', label: '危险浅底', group: '状态色' },
  { key: 'color-success', cssVar: '--sd-color-success', category: 'color.status', type: 'color', default: '#00b42a', label: '成功', group: '状态色' },
  { key: 'color-success-soft', cssVar: '--sd-color-success-soft', category: 'color.status', type: 'color', default: '#e8ffea', label: '成功浅底', group: '状态色' },
  { key: 'color-warning', cssVar: '--sd-color-warning', category: 'color.status', type: 'color', default: '#ff7d00', label: '警告', group: '状态色' },
  { key: 'color-warning-soft', cssVar: '--sd-color-warning-soft', category: 'color.status', type: 'color', default: '#fff7e8', label: '警告浅底', group: '状态色' },
  { key: 'color-info', cssVar: '--sd-color-info', category: 'color.status', type: 'color', default: '#107fff', label: '信息', group: '状态色' },
  { key: 'color-info-soft', cssVar: '--sd-color-info-soft', category: 'color.status', type: 'color', default: '#eef3ff', label: '信息浅底', group: '状态色' },

  // surface
  { key: 'color-chrome', cssVar: '--sd-color-chrome', category: 'color.surface', type: 'color', default: '#ffffff', label: '顶栏', group: '面层级' },
  { key: 'color-panel', cssVar: '--sd-color-panel', category: 'color.surface', type: 'color', default: '#ffffff', label: '侧栏面板', group: '面层级' },
  { key: 'color-surface', cssVar: '--sd-color-surface', category: 'color.surface', type: 'color', default: '#f7f8fa', label: '浅表面', group: '面层级' },
  { key: 'color-app', cssVar: '--sd-color-app', category: 'color.surface', type: 'color', default: '#eef0f4', label: '舞台底', group: '面层级' },
  { key: 'color-hover', cssVar: '--sd-color-hover', category: 'color.surface', type: 'color', default: '#f2f3f5', label: '通用悬停底', group: '面层级' },
  { key: 'color-mask', cssVar: '--sd-color-mask', category: 'color.surface', type: 'color', default: 'rgba(0, 0, 0, 0.45)', label: '遮罩', group: '面层级' },
  { key: 'color-tooltip', cssVar: '--sd-color-tooltip', category: 'color.surface', type: 'color', default: 'rgba(0, 0, 0, 0.85)', label: 'Tooltip 底', group: '面层级' },
  { key: 'color-highlight', cssVar: '--sd-color-highlight', category: 'color.surface', type: 'color', default: '#fff3bf', label: 'Markdown 高亮底', group: '面层级' },

  // field canvas
  { key: 'color-field-hover', cssVar: '--sd-color-field-hover', category: 'color.field', type: 'color', default: '#e8f3ff', label: '字段悬停底', group: '画布字段' },
  { key: 'color-field-selected', cssVar: '--sd-color-field-selected', category: 'color.field', type: 'color', default: '#f3f7ff', label: '字段选中底', group: '画布字段' },
  { key: 'color-field-border', cssVar: '--sd-color-field-border', category: 'color.field', type: 'color', default: '#107fff', label: '字段选中边', group: '画布字段' },

  // typography
  { key: 'font-family', cssVar: '--sd-font-family', category: 'typography', type: 'font', default: "'PingFang SC', 'Helvetica Neue', 'Segoe UI', system-ui, sans-serif", label: '字体', group: '字体' },
  { key: 'font-family-code', cssVar: '--sd-font-family-code', category: 'typography', type: 'font', default: "'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace", label: '等宽字体', group: '字体' },
  { key: 'font-size', cssVar: '--sd-font-size', category: 'typography', type: 'size', default: '13px', label: '基准字号', group: '字体' },
  { key: 'font-size-xs', cssVar: '--sd-font-size-xs', category: 'typography', type: 'size', default: '12px', label: '字号 xs', group: '字体' },
  { key: 'font-size-sm', cssVar: '--sd-font-size-sm', category: 'typography', type: 'size', default: '13px', label: '字号 sm', group: '字体' },
  { key: 'font-size-md', cssVar: '--sd-font-size-md', category: 'typography', type: 'size', default: '14px', label: '字号 md', group: '字体' },
  { key: 'font-size-lg', cssVar: '--sd-font-size-lg', category: 'typography', type: 'size', default: '16px', label: '字号 lg', group: '字体' },
  { key: 'line-height', cssVar: '--sd-line-height', category: 'typography', type: 'number', default: '1.5', label: '行高', group: '字体' },
  { key: 'line-height-sm', cssVar: '--sd-line-height-sm', category: 'typography', type: 'number', default: '1.38', label: '行高 sm', group: '字体' },
  { key: 'line-height-lg', cssVar: '--sd-line-height-lg', category: 'typography', type: 'number', default: '1.57', label: '行高 lg', group: '字体' },

  // radius
  { key: 'radius-xs', cssVar: '--sd-radius-xs', category: 'radius', type: 'size', default: '4px', label: '圆角 xs', group: '圆角' },
  { key: 'radius-sm', cssVar: '--sd-radius-sm', category: 'radius', type: 'size', default: '6px', label: '圆角 sm', group: '圆角' },
  { key: 'radius', cssVar: '--sd-radius', category: 'radius', type: 'size', default: '6px', label: '圆角默认', group: '圆角' },
  { key: 'radius-md', cssVar: '--sd-radius-md', category: 'radius', type: 'size', default: '8px', label: '圆角 md', group: '圆角' },
  { key: 'radius-lg', cssVar: '--sd-radius-lg', category: 'radius', type: 'size', default: '10px', label: '圆角 lg', group: '圆角' },
  { key: 'radius-xl', cssVar: '--sd-radius-xl', category: 'radius', type: 'size', default: '16px', label: '圆角 xl', group: '圆角' },
  { key: 'radius-full', cssVar: '--sd-radius-full', category: 'radius', type: 'size', default: '9999px', label: '全圆角', group: '圆角' },

  // space
  { key: 'space-1', cssVar: '--sd-space-1', category: 'space', type: 'size', default: '4px', label: '间距 1', group: '间距' },
  { key: 'space-2', cssVar: '--sd-space-2', category: 'space', type: 'size', default: '8px', label: '间距 2', group: '间距' },
  { key: 'space-3', cssVar: '--sd-space-3', category: 'space', type: 'size', default: '12px', label: '间距 3', group: '间距' },
  { key: 'space-4', cssVar: '--sd-space-4', category: 'space', type: 'size', default: '16px', label: '间距 4', group: '间距' },
  { key: 'space-5', cssVar: '--sd-space-5', category: 'space', type: 'size', default: '20px', label: '间距 5', group: '间距' },
  { key: 'space-6', cssVar: '--sd-space-6', category: 'space', type: 'size', default: '24px', label: '间距 6', group: '间距' },
  { key: 'space-8', cssVar: '--sd-space-8', category: 'space', type: 'size', default: '32px', label: '间距 8', group: '间距' },
  { key: 'sheet-gap', cssVar: '--sd-sheet-gap', category: 'space', type: 'size', default: '4px', label: '字段行距', group: '间距' },
  { key: 'label-control-gap', cssVar: '--sd-label-control-gap', category: 'space', type: 'size', default: '6px', label: '标签↔控件距', group: '间距' },

  // icon
  { key: 'icon-stroke', cssVar: '--sd-icon-stroke', category: 'control', type: 'number', default: '1.5', label: '图标描边', group: '图标' },
  { key: 'color-icon', cssVar: '--sd-color-icon', category: 'color.neutral', type: 'color', default: '#1f1f1f', label: '图标色', group: '图标' },
  { key: 'fold-width', cssVar: '--sd-fold-width', category: 'control', type: 'size', default: '14px', label: '折叠钮宽', group: '面板折叠' },
  { key: 'fold-height', cssVar: '--sd-fold-height', category: 'control', type: 'size', default: '40px', label: '折叠钮高', group: '面板折叠' },
  { key: 'fold-radius', cssVar: '--sd-fold-radius', category: 'radius', type: 'size', default: '9999px', label: '折叠钮圆角', group: '面板折叠' },
  { key: 'fold-bg', cssVar: '--sd-fold-bg', category: 'color.surface', type: 'color', default: '#ffffff', label: '折叠钮背景', group: '面板折叠' },
  { key: 'fold-border', cssVar: '--sd-fold-border', category: 'color.neutral', type: 'color', default: '#dee0e3', label: '折叠钮边框', group: '面板折叠' },
  { key: 'fold-fg', cssVar: '--sd-fold-fg', category: 'color.neutral', type: 'color', default: '#1f1f1f', label: '折叠钮图标色', group: '面板折叠' },

  // control
  { key: 'control-height', cssVar: '--sd-control-height', category: 'control', type: 'size', default: '32px', label: '控件高度', group: '控件' },
  { key: 'control-height-sm', cssVar: '--sd-control-height-sm', category: 'control', type: 'size', default: '28px', label: '控件高度 sm', group: '控件' },
  { key: 'control-height-lg', cssVar: '--sd-control-height-lg', category: 'control', type: 'size', default: '40px', label: '控件高度 lg', group: '控件' },
  { key: 'field-height', cssVar: '--sd-field-height', category: 'control', type: 'size', default: '32px', label: '字段控件高度', group: '控件' },
  { key: 'control-border-width', cssVar: '--sd-control-border-width', category: 'control', type: 'size', default: '1px', label: '控件边框宽', group: '控件' },
  { key: 'control-padding-x', cssVar: '--sd-control-padding-x', category: 'control', type: 'size', default: '11px', label: '控件水平内边距', group: '控件' },
  { key: 'control-padding-y', cssVar: '--sd-control-padding-y', category: 'control', type: 'size', default: '0px', label: '控件垂直内边距', group: '控件' },
  { key: 'control-ring-width', cssVar: '--sd-control-ring-width', category: 'control', type: 'size', default: '3px', label: '焦点环宽度', group: '控件' },
  { key: 'label-width', cssVar: '--sd-label-width', category: 'control', type: 'size', default: '100px', label: '标签宽（左右布局）', group: '控件' },

  // shadow
  { key: 'shadow-xs', cssVar: '--sd-shadow-xs', category: 'shadow', type: 'shadow', default: '0 1px 2px rgba(31, 35, 41, 0.04)', label: '阴影 xs', group: '阴影' },
  { key: 'shadow-paper', cssVar: '--sd-shadow-paper', category: 'shadow', type: 'shadow', default: '0 1px 3px rgba(31, 35, 41, 0.06), 0 0 0 1px rgba(31, 35, 41, 0.04)', label: '纸面阴影', group: '阴影' },
  { key: 'shadow-panel', cssVar: '--sd-shadow-panel', category: 'shadow', type: 'shadow', default: '0 0 0 1px rgba(31, 35, 41, 0.04)', label: '面板阴影', group: '阴影' },
  { key: 'shadow-pop', cssVar: '--sd-shadow-pop', category: 'shadow', type: 'shadow', default: '0 6px 16px rgba(31, 35, 41, 0.1), 0 0 0 1px rgba(31, 35, 41, 0.04)', label: '弹出阴影', group: '阴影' },
  { key: 'shadow-drag', cssVar: '--sd-shadow-drag', category: 'shadow', type: 'shadow', default: '0 10px 28px rgba(31, 35, 41, 0.16)', label: '拖拽阴影', group: '阴影' },
  { key: 'shadow-bar', cssVar: '--sd-shadow-bar', category: 'shadow', type: 'shadow', default: '0 1px 0 rgba(31, 35, 41, 0.04)', label: '顶栏分割影', group: '阴影' },

  // motion
  { key: 'ease', cssVar: '--sd-ease', category: 'motion', type: 'easing', default: 'cubic-bezier(0.2, 0.8, 0.2, 1)', label: '缓动', group: '动效' },
  { key: 'ease-in-out', cssVar: '--sd-ease-in-out', category: 'motion', type: 'easing', default: 'cubic-bezier(0.645, 0.045, 0.355, 1)', label: '缓动 in-out', group: '动效' },
  { key: 'duration', cssVar: '--sd-duration', category: 'motion', type: 'size', default: '140ms', label: '时长', group: '动效' },
  { key: 'duration-mid', cssVar: '--sd-duration-mid', category: 'motion', type: 'size', default: '200ms', label: '时长 mid', group: '动效' },
  { key: 'duration-slow', cssVar: '--sd-duration-slow', category: 'motion', type: 'size', default: '300ms', label: '时长 slow', group: '动效' },
] as const

export type ThemeOverrides = Partial<Record<(typeof THEME_TOKEN_CATALOG)[number]['key'], string>>

/** 默认主题对象（便于序列化 / 面板初始值） */
export function getDefaultTheme(): Record<string, string> {
  const out: Record<string, string> = {}
  for (const t of THEME_TOKEN_CATALOG) out[t.key] = t.default
  return out
}

/**
 * 把主题写到 DOM（类 Ant ConfigProvider 的运行时效果）
 * @param el 默认 document.documentElement；设计器可挂到 `.sd-designer` 根上做局部主题
 */
export function applyTheme(
  overrides: ThemeOverrides,
  el: HTMLElement | null = typeof document !== 'undefined' ? document.documentElement : null,
): void {
  if (!el) return
  const byKey = new Map(THEME_TOKEN_CATALOG.map((t) => [t.key, t]))
  for (const [key, value] of Object.entries(overrides)) {
    if (value == null || value === '') continue
    const def = byKey.get(key)
    if (!def) continue
    el.style.setProperty(def.cssVar, value)
  }
}

/**
 * 组件级覆盖 → `--sd-comp-{Name}-{catalogKey}`
 * 对标 Ant `theme.components.Button`；组件样式用
 * `var(--sd-comp-Button-color-primary, var(--sd-color-primary))` 读取。
 */
export function applyComponentTheme(
  components: Record<string, ThemeOverrides> | undefined | null,
  el: HTMLElement | null = typeof document !== 'undefined' ? document.documentElement : null,
): void {
  if (!el || !components) return
  const byKey = new Map(THEME_TOKEN_CATALOG.map((t) => [t.key, t]))
  for (const [comp, map] of Object.entries(components)) {
    if (!map || typeof map !== 'object') continue
    const ns = String(comp).replace(/[^A-Za-z0-9_-]/g, '')
    if (!ns) continue
    for (const [key, value] of Object.entries(map)) {
      if (value == null || value === '') continue
      if (!byKey.has(key)) continue
      el.style.setProperty(`--sd-comp-${ns}-${key}`, value)
    }
  }
}

/** 清除组件级内联变量（不碰全局 --sd-*） */
export function clearComponentTheme(
  el: HTMLElement | null = typeof document !== 'undefined' ? document.documentElement : null,
): void {
  if (!el?.style) return
  const drop: string[] = []
  for (let i = 0; i < el.style.length; i++) {
    const name = el.style.item(i)
    if (name.startsWith('--sd-comp-')) drop.push(name)
  }
  for (const name of drop) el.style.removeProperty(name)
}

/** 清除 applyTheme 写在元素上的内联变量（恢复 CSS 默认） */
export function clearTheme(
  el: HTMLElement | null = typeof document !== 'undefined' ? document.documentElement : null,
  keys?: string[],
): void {
  if (!el) return
  const list = keys?.length
    ? THEME_TOKEN_CATALOG.filter((t) => keys.includes(t.key))
    : THEME_TOKEN_CATALOG
  for (const t of list) el.style.removeProperty(t.cssVar)
  if (!keys?.length) clearComponentTheme(el)
}

/** 导出可粘贴的 CSS 片段（宿主静态主题文件） */
export function themeToCss(overrides: ThemeOverrides, selector = ':root'): string {
  const lines: string[] = [`${selector} {`]
  const merged = { ...getDefaultTheme(), ...overrides }
  for (const t of THEME_TOKEN_CATALOG) {
    lines.push(`  ${t.cssVar}: ${merged[t.key]};`)
  }
  lines.push('}')
  return lines.join('\n')
}

/** 主题编辑器顶部分类（对标 Ant Design Theme Editor：颜色 / 尺寸 / 风格 / 组件） */
export type ThemeEditorTab = 'color' | 'size' | 'style' | 'components'

export const THEME_EDITOR_TABS: {
  id: ThemeEditorTab
  label: string
}[] = [
  { id: 'color', label: '颜色' },
  { id: 'size', label: '尺寸' },
  { id: 'style', label: '风格' },
  { id: 'components', label: '组件' },
]

/** ThemeEditor「组件」页可调的命名空间（对标 Ant theme.components） */
export const THEME_COMPONENT_PRESETS: {
  name: string
  label: string
  keys: string[]
}[] = [
  { name: 'Button', label: '按钮 Button', keys: ['color-primary', 'color-primary-hover', 'color-primary-active', 'color-primary-fg'] },
  { name: 'Input', label: '输入框 Input', keys: ['color-primary', 'color-ring'] },
  { name: 'Select', label: '下拉 Select', keys: ['color-primary', 'color-ring'] },
  { name: 'Switch', label: '开关 Switch', keys: ['color-primary'] },
  { name: 'DatePicker', label: '日期 DatePicker', keys: ['color-primary', 'color-ring'] },
  { name: 'Radio', label: '单选 Radio', keys: ['color-primary'] },
  { name: 'Checkbox', label: '复选 Checkbox', keys: ['color-primary'] },
  { name: 'Upload', label: '上传 Upload', keys: ['color-primary'] },
  {
    name: 'Pagination',
    label: '分页 Pagination',
    keys: ['color-primary', 'color-primary-soft', 'color-ring'],
  },
]

function tokenBelongsToTab(t: ThemeTokenDef, tab: ThemeEditorTab): boolean {
  if (tab === 'color') return t.type === 'color'
  if (tab === 'size') {
    return (
      (t.category === 'typography' ||
        t.category === 'space' ||
        t.category === 'control') &&
      (t.type === 'size' || t.type === 'number')
    )
  }
  // 风格：圆角、阴影、动效、字体族（与 Ant borderRadius / boxShadow 同层）
  return (
    t.category === 'radius' ||
    t.category === 'shadow' ||
    t.category === 'motion' ||
    t.type === 'font' ||
    t.type === 'easing' ||
    t.type === 'shadow'
  )
}

/** 按编辑器 Tab 取令牌，再按 group 分组 */
export function tokensForEditorTab(tab: ThemeEditorTab): {
  group: string
  tokens: ThemeTokenDef[]
}[] {
  const map = new Map<string, ThemeTokenDef[]>()
  for (const t of THEME_TOKEN_CATALOG) {
    if (!tokenBelongsToTab(t, tab)) continue
    if (!map.has(t.group)) map.set(t.group, [])
    map.get(t.group)!.push(t as ThemeTokenDef)
  }
  return [...map.entries()].map(([group, tokens]) => ({ group, tokens }))
}

/** 统计相对默认值的修改数 */
export function countThemeChanges(overrides: ThemeOverrides): number {
  let n = 0
  const defaults = getDefaultTheme()
  for (const [k, v] of Object.entries(overrides)) {
    if (v == null || v === '') continue
    if (defaults[k] !== v) n += 1
  }
  return n
}

const STORAGE_KEY = 'scorpio.theme.overrides'
const COMPONENTS_STORAGE_KEY = 'scorpio.theme.components'

export function loadThemeOverrides(): ThemeOverrides {
  if (typeof localStorage === 'undefined') return {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ThemeOverrides
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveThemeOverrides(overrides: ThemeOverrides): void {
  if (typeof localStorage === 'undefined') return
  const cleaned: ThemeOverrides = {}
  const defaults = getDefaultTheme()
  for (const [k, v] of Object.entries(overrides)) {
    if (v == null || v === '' || defaults[k] === v) continue
    cleaned[k as keyof ThemeOverrides] = v
  }
  if (Object.keys(cleaned).length === 0) localStorage.removeItem(STORAGE_KEY)
  else localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned))
}

export type ThemeComponentOverridesMap = Record<string, ThemeOverrides>

export function loadThemeComponents(): ThemeComponentOverridesMap {
  if (typeof localStorage === 'undefined') return {}
  try {
    const raw = localStorage.getItem(COMPONENTS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as ThemeComponentOverridesMap
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveThemeComponents(components: ThemeComponentOverridesMap): void {
  if (typeof localStorage === 'undefined') return
  const cleaned: ThemeComponentOverridesMap = {}
  for (const [name, map] of Object.entries(components)) {
    if (!map || typeof map !== 'object') continue
    const inner: ThemeOverrides = {}
    for (const [k, v] of Object.entries(map)) {
      if (v == null || v === '') continue
      inner[k] = v
    }
    if (Object.keys(inner).length) cleaned[name] = inner
  }
  if (Object.keys(cleaned).length === 0)
    localStorage.removeItem(COMPONENTS_STORAGE_KEY)
  else localStorage.setItem(COMPONENTS_STORAGE_KEY, JSON.stringify(cleaned))
}

export function countComponentThemeChanges(
  components: ThemeComponentOverridesMap,
): number {
  let n = 0
  for (const map of Object.values(components)) {
    if (!map) continue
    for (const v of Object.values(map)) {
      if (v != null && v !== '') n += 1
    }
  }
  return n
}
