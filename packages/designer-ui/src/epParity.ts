/**
 * Element Plus 基础控件对齐清单（设计器 builtins）
 * 状态：done = 原语+属性面板可配；partial = 主路径已通；later = 明确延期
 */
export type EpParityStatus = 'done' | 'partial' | 'later'

export type EpParityItem = {
  control: string
  ep: string
  attr: string
  status: EpParityStatus
  note?: string
}

export const EP_PARITY: EpParityItem[] = [
  // Input
  { control: 'input', ep: 'Input', attr: 'clearable', status: 'done' },
  { control: 'input', ep: 'Input', attr: 'show-password', status: 'done' },
  { control: 'input', ep: 'Input', attr: 'show-word-limit', status: 'done' },
  { control: 'input', ep: 'Input', attr: 'prefix/suffix/prepend/append', status: 'done' },
  { control: 'input', ep: 'Input', attr: 'formatter/parser', status: 'done' },
  { control: 'input', ep: 'Input', attr: 'size/disabled/readonly', status: 'done' },
  // Textarea
  { control: 'textarea', ep: 'Input(textarea)', attr: 'rows/autosize/resize', status: 'done' },
  { control: 'textarea', ep: 'Input(textarea)', attr: 'maxlength/show-word-limit', status: 'done' },
  // InputNumber
  { control: 'number', ep: 'InputNumber', attr: 'min/max/step/precision', status: 'done' },
  { control: 'number', ep: 'InputNumber', attr: 'controls/controls-position', status: 'done' },
  { control: 'number', ep: 'InputNumber', attr: 'step-strictly/value-on-clear', status: 'done' },
  // Select
  { control: 'select', ep: 'Select', attr: 'clearable/filterable', status: 'done' },
  { control: 'select', ep: 'Select', attr: 'multiple/collapse-tags', status: 'done' },
  { control: 'select', ep: 'Select', attr: 'allow-create', status: 'done' },
  {
    control: 'select',
    ep: 'Select',
    attr: 'remote/remote-method',
    status: 'done',
    note: 'props.remote + fieldAdapters.remoteOptions',
  },
  // DatePicker — 货架 date + dateRange；props.picker ≡ type
  { control: 'date', ep: 'DatePicker', attr: 'type=date/datetime/month/year/week', status: 'done' },
  { control: 'date', ep: 'DatePicker', attr: 'header year/month drill + «» nav', status: 'done' },
  { control: 'date', ep: 'DatePicker', attr: 'time-spinner hh/mm/ss + confirm', status: 'done' },
  { control: 'date', ep: 'DatePicker', attr: 'week row highlight', status: 'done' },
  { control: 'dateRange', ep: 'DatePicker', attr: 'type=daterange/datetimerange', status: 'done' },
  { control: 'dateRange', ep: 'DatePicker', attr: 'type=monthrange/yearrange', status: 'done' },
  { control: 'dateRange', ep: 'DatePicker', attr: 'start/end-placeholder/range-separator', status: 'done' },
  {
    control: 'date',
    ep: 'DatePicker',
    attr: 'type=dates/years/months/quarter*',
    status: 'done',
    note: 'dates/months/years 多选；quarter/quarterrange',
  },
  {
    control: 'date',
    ep: 'DatePicker',
    attr: 'shortcuts',
    status: 'done',
    note: '内置快捷项 + props.shortcuts',
  },
  {
    control: 'date',
    ep: 'DatePicker',
    attr: 'disabled-date (disablePast/Future)',
    status: 'done',
    note: '布尔 → min/max；自定义见 adapters.disabledDate',
  },
  {
    control: 'date',
    ep: 'DatePicker',
    attr: 'disabled-date (host fn)',
    status: 'done',
    note: 'fieldAdapters.disabledDate(ymd)；与 min/max 叠加',
  },
  {
    control: 'dateRange',
    ep: 'DatePicker',
    attr: 'unlink-panels',
    status: 'done',
    note: 'props.unlinkPanels；默认独立翻页（!== false）',
  },
  // Switch
  { control: 'switch', ep: 'Switch', attr: 'inline-prompt / active-text', status: 'done' },
  {
    control: 'switch',
    ep: 'Switch',
    attr: 'active-value/inactive-value 非布尔',
    status: 'done',
    note: 'props.activeValue/inactiveValue；默认 true/false',
  },
  // Radio / Checkbox
  { control: 'radio', ep: 'RadioGroup', attr: 'direction / options', status: 'done' },
  { control: 'checkbox', ep: 'CheckboxGroup', attr: 'direction / options', status: 'done' },
  {
    control: 'radio',
    ep: 'Radio',
    attr: 'button/border',
    status: 'done',
    note: 'props.optionStyle=default|button|border',
  },
  // Rate / IconSelect（扩展控件，非氚云）
  {
    control: 'rate',
    ep: 'Rate',
    attr: 'max / allow-half / clearable / show-score',
    status: 'done',
  },
  {
    control: 'iconSelect',
    ep: '—',
    attr: 'icons grid + searchable/clearable',
    status: 'done',
    note: '存内置图标名字符串；候选可由 props.icons 覆盖',
  },
  // Cascader (address)
  { control: 'address', ep: 'Cascader', attr: 'filterable/clearable/level', status: 'done' },
  { control: 'address', ep: 'Cascader', attr: 'separator/show-all-levels/check-strictly', status: 'done' },
  // Upload
  { control: 'fileUpload', ep: 'Upload', attr: 'limit/accept/multiple', status: 'done' },
  { control: 'imageUpload', ep: 'Upload', attr: 'list-type=picture-card/preview + 氚云上传多张', status: 'done' },
  {
    control: 'fileUpload',
    ep: 'Upload',
    attr: 'drag/auto-upload/http-request',
    status: 'done',
    note: 'drag/autoUpload 属性；http-request≡adapters.upload',
  },
]

export function epParitySummary() {
  const total = EP_PARITY.length
  const done = EP_PARITY.filter((i) => i.status === 'done').length
  const partial = EP_PARITY.filter((i) => i.status === 'partial').length
  const later = EP_PARITY.filter((i) => i.status === 'later').length
  return { total, done, partial, later }
}
