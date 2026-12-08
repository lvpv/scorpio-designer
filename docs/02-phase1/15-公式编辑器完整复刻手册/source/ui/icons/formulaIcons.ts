/**
 * 公式编辑器所需最小图标集（从 packages/designer-ui/src/icons/registry.ts 抽取）
 * 复刻时不依赖完整 icon registry。
 */

export type IconNode = [string, Record<string, string | number>]

const I: Record<string, IconNode[]> = {
  search: [
    ['circle', { cx: '11', cy: '11', r: '8' }],
    ['path', { d: 'm21 21-4.3-4.3' }],
  ],
  close: [
    ['path', { d: 'M18 6 6 18' }],
    ['path', { d: 'm6 6 12 12' }],
  ],
  caretRight: [
    ['path', { d: 'M10 5.5v13L17 12z', fill: 'currentColor', stroke: 'none' }],
  ],
  expand: [
    ['path', { d: 'M9 4H4v5' }],
    ['path', { d: 'M15 4h5v5' }],
    ['path', { d: 'M4 15v5h5' }],
    ['path', { d: 'M20 15v5h-5' }],
  ],
  collapse: [
    ['path', { d: 'M9 9H4V4' }],
    ['path', { d: 'M20 4h-5v5' }],
    ['path', { d: 'M4 20v-5h5' }],
    ['path', { d: 'M15 20h5v-5' }],
  ],
  formulaFx: [
    ['path', { d: 'M4 5v14' }],
    ['path', { d: 'M4 5h5a3 3 0 0 1 0 6H4' }],
    ['path', { d: 'M4 11h6' }],
    ['path', { d: 'm14 5 7 14' }],
    ['path', { d: 'm21 5-7 14' }],
  ],
  users: [
    ['path', { d: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' }],
    ['circle', { cx: '9', cy: '7', r: '4' }],
    ['path', { d: 'M22 21v-2a4 4 0 0 0-3-3.87' }],
    ['path', { d: 'M16 3.13a4 4 0 0 1 0 7.75' }],
  ],
  layout: [
    ['rect', { width: '18', height: '18', x: '3', y: '3', rx: '2' }],
    ['path', { d: 'M3 9h18' }],
    ['path', { d: 'M9 21V9' }],
  ],
  date: [
    ['path', { d: 'M8 2v4' }],
    ['path', { d: 'M16 2v4' }],
    ['rect', { width: '18', height: '18', x: '3', y: '4', rx: '2' }],
    ['path', { d: 'M3 10h18' }],
  ],
  input: [
    ['rect', { width: '20', height: '12', x: '2', y: '6', rx: '2' }],
    ['path', { d: 'M6 10h.01' }],
    ['path', { d: 'M10 10h8' }],
  ],
  number: [
    ['path', { d: 'M4 8h16' }],
    ['path', { d: 'M4 16h16' }],
    ['path', { d: 'M8 4v16' }],
    ['path', { d: 'M16 4v16' }],
  ],
  form: [
    ['path', { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' }],
    ['path', { d: 'M14 2v6h6' }],
    ['path', { d: 'M8 13h8' }],
    ['path', { d: 'M8 17h8' }],
  ],
  groupTitle: [
    ['path', { d: 'M4 6h16' }],
    ['path', { d: 'M4 12h10' }],
    ['path', { d: 'M4 18h16' }],
  ],
  gitBranch: [
    ['line', { x1: '6', x2: '6', y1: '3', y2: '15' }],
    ['circle', { cx: '18', cy: '6', r: '3' }],
    ['circle', { cx: '6', cy: '18', r: '3' }],
    ['path', { d: 'M18 9a9 9 0 0 1-9 9' }],
  ],
}

const FIELD_ICON: Record<string, string> = {
  text: 'input',
  textarea: 'input',
  number: 'number',
  money: 'number',
  date: 'date',
  datetime: 'date',
  dateRange: 'date',
  switch: 'form',
  formula: 'formulaFx',
  summary: 'formulaFx',
  user: 'users',
  users: 'users',
  dept: 'layout',
  department: 'layout',
  subTable: 'layout',
  groupTitle: 'groupTitle',
}

const SYSTEM_FORMULA_ICON: Record<string, string> = {
  Name: 'groupTitle',
  OwnerId: 'users',
  CreatedBy: 'users',
  OwnerDeptId: 'layout',
  CreatedTime: 'date',
  ModifiedTime: 'date',
  Status: 'gitBranch',
}

export function resolveIcon(name: string): IconNode[] {
  return I[name] || I.form
}

export function iconForField(type: string): string {
  return FIELD_ICON[type] || 'form'
}

export function iconForFormulaField(code?: string, fieldType?: string): string {
  if (code && SYSTEM_FORMULA_ICON[code]) return SYSTEM_FORMULA_ICON[code]
  if (fieldType) return iconForField(fieldType)
  if (code) {
    const lower = code.toLowerCase()
    if (lower.includes('time') || lower.includes('date')) return 'date'
    if (lower.includes('user') || lower.includes('owner')) return 'users'
    if (lower.includes('dept')) return 'layout'
  }
  return 'input'
}
