/**
 * 氚云对照属性增强：叠在 form-field-props.json 之上。
 * 仅补氚云设计器常见项；Naive/旧 Forge 已有项不重复。
 */

/** @type {Record<string, Array<Record<string, any>>>} */
export const TRITIUM_PROP_OVERLAY = {
  input: [
    { key: 'format', title: '格式', type: 'select', group: '输入行为', priority: 'common', surface: 'basic', default: 'text', options: [
      { label: '普通文本', value: 'text' },
      { label: '手机号', value: 'mobile' },
      { label: '电话', value: 'tel' },
      { label: '邮箱', value: 'email' },
      { label: '身份证', value: 'idCard' },
    ] },
    { key: 'scanInput', title: '允许扫码输入', type: 'boolean', group: '扫码', priority: 'common', surface: 'basic', default: false },
    { key: 'scanEditable', title: '可修改扫码结果', type: 'boolean', group: '扫码', priority: 'common', surface: 'basic', default: true },
    { key: 'aiVoice', title: 'AI 语音录入', type: 'boolean', group: '输入行为', priority: 'common', surface: 'basic', default: false },
  ],
  textarea: [
    { key: 'rows', title: '可见行数', type: 'number', group: '输入行为', priority: 'common', surface: 'basic', default: 3, min: 2, max: 20 },
    { key: 'aiVoice', title: 'AI 语音录入', type: 'boolean', group: '输入行为', priority: 'common', surface: 'basic', default: false },
  ],
  date: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy-MM-dd', options: [
      { label: '年-月-日', value: 'yyyy-MM-dd' },
      { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
      { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
      { label: '年-月', value: 'yyyy-MM' },
      { label: '年', value: 'yyyy' },
    ] },
    { key: 'defaultToday', title: '默认当天', type: 'boolean', group: '日期', priority: 'common', surface: 'basic', default: false },
  ],
  datetime: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy-MM-dd HH:mm', options: [
      { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
      { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
    ] },
  ],
  month: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy-MM', options: [
      { label: '年-月', value: 'yyyy-MM' },
    ] },
  ],
  year: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '日期', priority: 'common', surface: 'basic', default: 'yyyy', options: [
      { label: '年', value: 'yyyy' },
    ] },
  ],
  number: [
    { key: 'thousandSeparator', title: '千分位', type: 'boolean', group: '数字', priority: 'common', surface: 'basic', default: false },
    { key: 'precision', title: '小数精度', type: 'number', group: '数字', priority: 'common', surface: 'basic', default: null, min: 0, max: 8 },
  ],
  money: [
    { key: 'showChinese', title: '显示大写', type: 'boolean', group: '金额', priority: 'common', surface: 'basic', default: false },
    { key: 'currencySymbol', title: '货币符号', type: 'string', group: '金额', priority: 'common', surface: 'basic', default: '¥' },
    { key: 'precision', title: '小数精度', type: 'number', group: '金额', priority: 'common', surface: 'basic', default: 2, min: 0, max: 4 },
  ],
  radio: [
    { key: 'direction', title: '排列方式', type: 'select', group: '选项', priority: 'common', surface: 'basic', default: 'horizontal', options: [
      { label: '横向', value: 'horizontal' },
      { label: '纵向', value: 'vertical' },
    ] },
    { key: 'colorful', title: '彩色选项', type: 'boolean', group: '选项', priority: 'common', surface: 'basic', default: false },
    { key: 'options', title: '选项', type: 'options', group: '选项', priority: 'common', surface: 'basic', default: [
      { label: '选项一', value: '1', color: '#2D7BFF' },
      { label: '选项二', value: '2', color: '#34C759' },
    ] },
    { key: 'mobileMode', title: '移动端显示', type: 'select', group: '外观', priority: 'common', default: 'sheet', options: [
      { label: '侧滑选择', value: 'sheet' },
      { label: '平铺', value: 'tile' },
    ] },
  ],
  radioButton: [
    { key: 'direction', title: '排列方式', type: 'select', group: '选项', priority: 'common', surface: 'basic', default: 'horizontal', options: [
      { label: '横向', value: 'horizontal' },
      { label: '纵向', value: 'vertical' },
    ] },
    { key: 'colorful', title: '彩色选项', type: 'boolean', group: '选项', priority: 'common', surface: 'basic', default: false },
    { key: 'options', title: '选项', type: 'options', group: '选项', priority: 'common', surface: 'basic', default: [
      { label: '选项一', value: '1', color: '#2D7BFF' },
      { label: '选项二', value: '2', color: '#34C759' },
    ] },
  ],
  checkbox: [
    { key: 'direction', title: '排列方式', type: 'select', group: '选项', priority: 'common', surface: 'basic', default: 'horizontal', options: [
      { label: '横向', value: 'horizontal' },
      { label: '纵向', value: 'vertical' },
    ] },
    { key: 'colorful', title: '彩色选项', type: 'boolean', group: '选项', priority: 'common', surface: 'basic', default: false },
    { key: 'options', title: '选项', type: 'options', group: '选项', priority: 'common', surface: 'basic', default: [
      { label: '选项一', value: '1', color: '#2D7BFF' },
      { label: '选项二', value: '2', color: '#34C759' },
    ] },
  ],
  select: [
    { key: 'colorful', title: '彩色选项', type: 'boolean', group: '选项', priority: 'common', surface: 'basic', default: false },
    { key: 'options', title: '选项', type: 'options', group: '选项', priority: 'common', surface: 'basic', default: [
      { label: '选项一', value: '1', color: '#2D7BFF' },
      { label: '选项二', value: '2', color: '#34C759' },
    ] },
    { key: 'dataSourceMode', title: '数据来源', type: 'select', group: '数据', priority: 'common', default: 'custom', options: [
      { label: '自定义', value: 'custom' },
      { label: '关联已有表单数据', value: 'relate' },
    ] },
    { key: 'mobileMode', title: '移动端显示', type: 'select', group: '外观', priority: 'common', default: 'sheet', options: [
      { label: '侧滑选择', value: 'sheet' },
      { label: '下拉', value: 'dropdown' },
    ] },
  ],
  switch: [
    { key: 'checkedText', title: '开启文案', type: 'string', group: '是/否', priority: 'common', surface: 'basic', default: '是' },
    { key: 'uncheckedText', title: '关闭文案', type: 'string', group: '是/否', priority: 'common', surface: 'basic', default: '否' },
  ],
  fileUpload: [
    { key: 'maxCount', title: '最大数量', type: 'number', group: '附件', priority: 'common', surface: 'basic', default: 9, min: 1 },
    { key: 'maxSize', title: '单文件上限(MB)', type: 'number', group: '附件', priority: 'common', surface: 'basic', default: 20, min: 1 },
    { key: 'acceptTypes', title: '允许类型', type: 'string', group: '附件', priority: 'common', surface: 'basic', default: '', placeholder: '如 .pdf,.doc,.xlsx' },
  ],
  imageUpload: [
    { key: 'maxCount', title: '最大数量', type: 'number', group: '图片', priority: 'common', surface: 'basic', default: 9, min: 1 },
    { key: 'maxSize', title: '单图上限(MB)', type: 'number', group: '图片', priority: 'common', surface: 'basic', default: 10, min: 1 },
    { key: 'acceptTypes', title: '允许类型', type: 'string', group: '图片', priority: 'common', surface: 'basic', default: '.jpg,.jpeg,.png,.gif,.webp' },
    { key: 'enableCamera', title: '允许拍照', type: 'boolean', group: '图片', priority: 'common', surface: 'basic', default: false },
  ],
  regionTreeSelect: [
    { key: 'level', title: '地址格式', type: 'select', group: '地址', priority: 'common', surface: 'basic', default: 3, options: [
      { label: '省', value: 1 },
      { label: '省-市', value: 2 },
      { label: '省-市-县', value: 3 },
      { label: '省-市-县-街道', value: 4 },
    ] },
    { key: 'showDetail', title: '显示详细地址', type: 'boolean', group: '地址', priority: 'common', surface: 'basic', default: true },
  ],
  location: [
    { key: 'placeholder', title: '占位提示', type: 'string', group: '位置', priority: 'common', surface: 'basic', default: '请选择位置' },
  ],
  userSelect: [
    { key: 'definition', title: '控件定义', type: 'string', group: '人员', priority: 'common', surface: 'basic', default: '' },
    { key: 'defaultValueMode', title: '默认值模式', type: 'select', group: '人员', priority: 'common', surface: 'basic', default: 'fixed', options: [
      { label: '固定值', value: 'fixed' },
      { label: '公式', value: 'formula' },
      { label: '当前用户', value: 'currentUser' },
    ] },
    { key: 'selectScopeIds', title: '人员选择范围', type: 'array', group: '人员', priority: 'common', surface: 'basic', default: [] },
    { key: 'fillMap', title: '人员信息填充', type: 'object', group: '人员', priority: 'common', surface: 'basic', default: {} },
    { key: 'allowViewData', title: '允许所选人员查看数据', type: 'boolean', group: '人员', priority: 'common', surface: 'basic', default: false },
  ],
  orgTreeSelect: [
    { key: 'definition', title: '控件定义', type: 'string', group: '部门', priority: 'common', surface: 'basic', default: '' },
    { key: 'defaultValueMode', title: '默认值模式', type: 'select', group: '部门', priority: 'common', surface: 'basic', default: 'fixed', options: [
      { label: '固定值', value: 'fixed' },
      { label: '公式', value: 'formula' },
      { label: '当前用户部门', value: 'currentDept' },
    ] },
    { key: 'selectScopeIds', title: '部门选择范围', type: 'array', group: '部门', priority: 'common', surface: 'basic', default: [] },
  ],
  seqNo: [
    { key: 'dateFormat', title: '日期格式', type: 'select', group: '流水号', priority: 'common', surface: 'basic', default: 'yyyyMMdd', options: [
      { label: 'yyyyMMdd', value: 'yyyyMMdd' },
      { label: 'yyyyMM', value: 'yyyyMM' },
      { label: 'yyyy', value: 'yyyy' },
      { label: '无日期', value: 'none' },
    ] },
    { key: 'digits', title: '自增位数', type: 'number', group: '流水号', priority: 'common', surface: 'basic', default: 4, min: 1, max: 10 },
    { key: 'resetBy', title: '重置周期', type: 'select', group: '流水号', priority: 'common', surface: 'basic', default: 'day', options: [
      { label: '按日', value: 'day' },
      { label: '按月', value: 'month' },
      { label: '按年', value: 'year' },
      { label: '不重置', value: 'never' },
    ] },
    { key: 'prefix', title: '前缀', type: 'string', group: '流水号', priority: 'common', surface: 'basic', default: '' },
  ],
  formula: [
    { key: 'expression', title: '公式', type: 'string', group: '公式', priority: 'common', surface: 'basic', default: '' },
    { key: 'resultType', title: '结果类型', type: 'select', group: '公式', priority: 'common', surface: 'basic', default: 'number', options: [
      { label: '数字', value: 'number' },
      { label: '文本', value: 'text' },
      { label: '日期', value: 'date' },
    ] },
  ],
  summary: [
    { key: 'expression', title: '汇总公式', type: 'string', group: '汇总', priority: 'common', surface: 'basic', default: '' },
    { key: 'resultType', title: '结果类型', type: 'select', group: '汇总', priority: 'common', surface: 'basic', default: 'number', options: [
      { label: '数字', value: 'number' },
      { label: '文本', value: 'text' },
    ] },
  ],
  subTable: [
    { key: 'rowHeight', title: '行高', type: 'select', group: '子表', priority: 'common', surface: 'basic', default: 'common', options: [
      { label: '紧凑', value: 'compact' },
      { label: '标准', value: 'common' },
      { label: '适中', value: 'medium' },
    ] },
    { key: 'showCheck', title: '显示勾选列', type: 'boolean', group: '子表', priority: 'common', surface: 'basic', default: true },
    { key: 'showSeq', title: '显示序号列', type: 'boolean', group: '子表', priority: 'common', surface: 'basic', default: true },
  ],
  button: [
    { key: 'text', title: '按钮文字', type: 'string', group: '按钮', priority: 'common', surface: 'basic', default: '按钮' },
    { key: 'buttonType', title: '按钮类型', type: 'select', group: '按钮', priority: 'common', surface: 'basic', default: 'primary', options: [
      { label: '主要', value: 'primary' },
      { label: '次要', value: 'default' },
      { label: '虚线', value: 'dashed' },
    ] },
  ],
  objectReference: [
    { key: 'targetObject', title: '关联表单', type: 'string', group: '关联', priority: 'common', surface: 'basic', default: '' },
    { key: 'displayField', title: '显示字段', type: 'string', group: '关联', priority: 'common', surface: 'basic', default: '' },
  ],
  recordSelector: [
    { key: 'targetObject', title: '关联表单', type: 'string', group: '关联', priority: 'common', surface: 'basic', default: '' },
  ],
  refProp: [
    { key: 'refField', title: '关联字段', type: 'string', group: '关联属性', priority: 'common', surface: 'basic', default: '' },
  ],
  description: [
    { key: 'content', title: '说明内容', type: 'string', group: '内容', priority: 'common', surface: 'basic', default: '请填写说明文字' },
    { key: 'contentIsHtml', title: '按 HTML 渲染', type: 'boolean', group: '内容', priority: 'common', surface: 'basic', default: false },
  ],
  groupTitle: [
    { key: 'alignment', title: '标题对齐', type: 'select', group: '外观', priority: 'common', surface: 'basic', default: 'left', options: [
      { label: '左对齐', value: 'left' },
      { label: '居中', value: 'center' },
      { label: '右对齐', value: 'right' },
    ] },
  ],
  aiOcr: [
    { key: 'placeholder', title: '占位提示', type: 'string', group: 'AI', priority: 'common', surface: 'basic', default: '上传图片进行识别' },
  ],
  signature: [
    { key: 'penColor', title: '笔触颜色', type: 'string', group: '签名', priority: 'common', surface: 'basic', default: '#1f2329' },
  ],
  extension: [
    { key: 'extKey', title: '扩展标识', type: 'string', group: '扩展', priority: 'common', surface: 'basic', default: '' },
  ],
  dictSelect: [
    { key: 'dictType', title: '字典类型', type: 'string', group: '数据', priority: 'common', surface: 'basic', default: '' },
  ],
  createdBy: [
    { key: 'placeholder', title: '占位提示', type: 'string', group: '系统', priority: 'common', surface: 'basic', default: '自动填充创建人' },
  ],
  owner: [
    { key: 'placeholder', title: '占位提示', type: 'string', group: '系统', priority: 'common', surface: 'basic', default: '自动填充拥有者' },
  ],
  ownerDept: [
    { key: 'placeholder', title: '占位提示', type: 'string', group: '系统', priority: 'common', surface: 'basic', default: '自动填充所属部门' },
  ],
  createdTime: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '系统', priority: 'common', surface: 'basic', default: 'yyyy-MM-dd HH:mm:ss', options: [
      { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
      { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
    ] },
  ],
  modifiedTime: [
    { key: 'displayFormat', title: '显示格式', type: 'select', group: '系统', priority: 'common', surface: 'basic', default: 'yyyy-MM-dd HH:mm:ss', options: [
      { label: '年-月-日 时:分:秒', value: 'yyyy-MM-dd HH:mm:ss' },
      { label: '年-月-日 时:分', value: 'yyyy-MM-dd HH:mm' },
    ] },
  ],
}

/** 将增强属性合并进 spec（同 key 以增强为准） */
export function enhanceSpec(spec) {
  if (!spec?.type)
    return spec
  const overlay = TRITIUM_PROP_OVERLAY[spec.type]
  if (!overlay?.length)
    return spec
  const map = new Map()
  for (const property of spec.properties || [])
    map.set(property.key, { ...property })
  for (const property of overlay)
    map.set(property.key, { ...(map.get(property.key) || {}), ...property })
  return { ...spec, properties: [...map.values()] }
}
