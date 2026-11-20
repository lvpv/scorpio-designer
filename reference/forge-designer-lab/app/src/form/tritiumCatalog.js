/**
 * 氚云组件库呈现层：分组 / 顺序 / 中文名 / 是否可点。
 * 真实能力仍走 form-field-props.json；缺能力的先灰显占位。
 */

/** @typedef {{ type: string, label: string, icon?: string, enabled?: boolean, mapsTo?: string, desc?: string }} TritiumItem */

/** @type {{ name: string, items: TritiumItem[] }[]} */
export const tritiumGroups = [
  {
    name: '基础控件',
    items: [
      { type: 'input', label: '单行文本', mapsTo: 'input', enabled: true },
      { type: 'textarea', label: '多行文本', mapsTo: 'textarea', enabled: true },
      { type: 'date', label: '日期', mapsTo: 'date', enabled: true },
      { type: 'number', label: '数字', mapsTo: 'number', enabled: true },
      { type: 'radio', label: '单选框', mapsTo: 'radio', enabled: true },
      { type: 'checkbox', label: '复选框', mapsTo: 'checkbox', enabled: true },
      { type: 'select', label: '下拉框', mapsTo: 'select', enabled: true },
      { type: 'switch', label: '是/否', mapsTo: 'switch', enabled: true },
      { type: 'fileUpload', label: '附件', mapsTo: 'fileUpload', enabled: true },
      { type: 'imageUpload', label: '图片', mapsTo: 'imageUpload', enabled: true },
      { type: 'address', label: '地址', mapsTo: 'regionTreeSelect', enabled: true, desc: '省市区地址' },
      { type: 'location', label: '位置', mapsTo: 'location', enabled: true },
      { type: 'userSelect', label: '人员单选', mapsTo: 'userSelect', enabled: true },
      { type: 'userMulti', label: '人员多选', mapsTo: 'userSelect', enabled: true, desc: '多选人员' },
      { type: 'orgTreeSelect', label: '部门单选', mapsTo: 'orgTreeSelect', enabled: true },
      { type: 'orgMulti', label: '部门多选', mapsTo: 'orgTreeSelect', enabled: true, desc: '多选部门' },
    ],
  },
  {
    name: '布局控件',
    items: [
      { type: 'groupTitle', label: '分组标题', mapsTo: 'groupTitle', enabled: true },
      { type: 'columnLayout', label: '一行多列', mapsTo: 'columnLayout', enabled: true },
      { type: 'description', label: '描述说明', mapsTo: 'description', enabled: true },
      { type: 'subTable', label: '子表', mapsTo: 'subTable', enabled: true },
      { type: 'tabs', label: '标签页', mapsTo: 'tabs', enabled: true },
    ],
  },
  {
    name: '系统控件',
    items: [
      { type: 'seqNo', label: '流水号', mapsTo: 'seqNo', enabled: true },
      { type: 'createdBy', label: '创建人', mapsTo: 'createdBy', enabled: true },
      { type: 'owner', label: '拥有者', mapsTo: 'owner', enabled: true },
      { type: 'ownerDept', label: '所属部门', mapsTo: 'ownerDept', enabled: true },
      { type: 'createdTime', label: '创建时间', mapsTo: 'createdTime', enabled: true },
      { type: 'modifiedTime', label: '修改时间', mapsTo: 'modifiedTime', enabled: true },
    ],
  },
  {
    name: '高级控件',
    items: [
      { type: 'refForm', label: '关联表单', mapsTo: 'objectReference', enabled: true },
      { type: 'refProp', label: '关联属性', mapsTo: 'refProp', enabled: true },
      { type: 'refMulti', label: '关联多选', mapsTo: 'recordSelector', enabled: true },
      { type: 'formula', label: '公式型控件', mapsTo: 'formula', enabled: true },
      { type: 'summary', label: '汇总计算', mapsTo: 'summary', enabled: true },
      { type: 'button', label: '按钮', mapsTo: 'button', enabled: true },
      { type: 'signature', label: '手写签名', mapsTo: 'signature', enabled: true },
      { type: 'aiOcr', label: 'AI识别', mapsTo: 'aiOcr', enabled: true },
      { type: 'extension', label: '扩展控件', mapsTo: 'extension', enabled: true },
      { type: 'money', label: '金额', mapsTo: 'money', enabled: true },
      { type: 'dictSelect', label: '字典下拉', mapsTo: 'dictSelect', enabled: true },
    ],
  },
]

const builtinSpecs = {
  groupTitle: { type: 'groupTitle', label: '分组标题', group: '布局控件', layout: { defaultSpan: 24 }, properties: [] },
  columnLayout: { type: 'columnLayout', label: '一行多列', group: '布局控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'columns', title: '列数', type: 'number', default: 2 },
    { key: 'ratio', title: '占比', type: 'string', default: '1-1' },
  ] },
  description: { type: 'description', label: '描述说明', group: '布局控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'content', title: '说明内容', type: 'string', default: '请填写说明文字' },
  ] },
  subTable: { type: 'subTable', label: '子表', group: '布局控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'rowHeight', title: '行高', type: 'select', default: 'common' },
    { key: 'showCheck', title: '显示勾选列', type: 'boolean', default: true },
    { key: 'showSeq', title: '显示序号列', type: 'boolean', default: true },
  ] },
  tabs: { type: 'tabs', label: '标签页', group: '布局控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'tabs', title: '页签', type: 'json', default: [{ key: 'tab_1', label: '页签1' }, { key: 'tab_2', label: '页签2' }] },
  ] },
  seqNo: { type: 'seqNo', label: '流水号', group: '系统控件', layout: { defaultSpan: 24 }, properties: [] },
  createdBy: { type: 'createdBy', label: '创建人', group: '系统控件', layout: { defaultSpan: 24 }, properties: [] },
  owner: { type: 'owner', label: '拥有者', group: '系统控件', layout: { defaultSpan: 24 }, properties: [] },
  ownerDept: { type: 'ownerDept', label: '所属部门', group: '系统控件', layout: { defaultSpan: 24 }, properties: [] },
  createdTime: { type: 'createdTime', label: '创建时间', group: '系统控件', layout: { defaultSpan: 24 }, properties: [] },
  modifiedTime: { type: 'modifiedTime', label: '修改时间', group: '系统控件', layout: { defaultSpan: 24 }, properties: [] },
  location: { type: 'location', label: '位置', group: '基础控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'placeholder', title: '占位提示', type: 'string', default: '请选择位置' },
  ] },
  formula: { type: 'formula', label: '公式型控件', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'expression', title: '公式', type: 'string', default: '' },
  ] },
  summary: { type: 'summary', label: '汇总计算', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'expression', title: '汇总公式', type: 'string', default: '' },
  ] },
  button: { type: 'button', label: '按钮', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'text', title: '按钮文字', type: 'string', default: '按钮' },
  ] },
  signature: { type: 'signature', label: '手写签名', group: '高级控件', layout: { defaultSpan: 24 }, properties: [] },
  refProp: { type: 'refProp', label: '关联属性', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'refField', title: '关联字段', type: 'string', default: '' },
  ] },
  aiOcr: { type: 'aiOcr', label: 'AI识别', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'placeholder', title: '占位提示', type: 'string', default: '上传图片进行识别' },
  ] },
  extension: { type: 'extension', label: '扩展控件', group: '高级控件', layout: { defaultSpan: 24 }, properties: [
    { key: 'extKey', title: '扩展标识', type: 'string', default: '' },
  ] },
}

export function builtinSpecOf(type) {
  return builtinSpecs[type] || null
}

export function resolveComponentKey(shelfType) {
  for (const group of tritiumGroups) {
    const item = group.items.find(entry => entry.type === shelfType)
    if (item)
      return item.mapsTo || item.type
  }
  return shelfType
}

export function shelfLabelOf(shelfType) {
  for (const group of tritiumGroups) {
    const item = group.items.find(entry => entry.type === shelfType)
    if (item)
      return item.label
  }
  return shelfType
}
