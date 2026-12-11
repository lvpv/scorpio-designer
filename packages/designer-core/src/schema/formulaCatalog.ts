/**
 * 公式编辑器目录：字段映射 + 运算符 + 函数库
 * 对齐氚云「隐藏条件 / 计算公式」弹层（存盘用 code，界面展 label）
 * 实录见 docs/02-phase1/13-氚云公式编辑器实录.md
 */

/** 编辑器 atomic chip 分色（一比一氚云 CSS） */
export type FormulaTokenKind =
  | 'text'
  | 'user'
  | 'dept'
  | 'date'
  | 'number'
  | 'bool'
  | 'org'
  | 'attachment'
  | 'invalid'

export const FORMULA_TOKEN_COLORS: Record<
  FormulaTokenKind,
  { color: string; bg: string }
> = {
  text: { color: '#107fff', bg: '#e6f6ff' },
  user: { color: '#0fc6b5', bg: '#cff4f0' },
  dept: { color: '#0fc6b5', bg: '#cff4f0' },
  date: { color: '#10c970', bg: '#e7f9f7' },
  number: { color: '#b357ff', bg: '#f7eeff' },
  bool: { color: '#ffa400', bg: '#fff5e5' },
  org: { color: '#00b8ee', bg: '#ccf1fc' },
  attachment: { color: '#1f1f1f', bg: '#f2f2f2' },
  invalid: { color: '#ff3640', bg: '#fbeaed' },
}

export type FormulaFieldRef = {
  code: string
  label: string
  /** system | business | org | role */
  group?: 'system' | 'business' | 'org' | 'role'
  /** 控件类型 / 语义，用于 chip 分色 */
  fieldType?: string
  tokenKind?: FormulaTokenKind
}

export type FormulaCatalog = {
  system: FormulaFieldRef[]
  business: FormulaFieldRef[]
  all: FormulaFieldRef[]
}

export type FormulaFn = {
  name: string
  /** 函数说明（中栏） */
  tip: string
  /** 函数示例（中栏） */
  example?: string
  category: 'logic' | 'math' | 'text' | 'date' | 'other'
  /** 无参函数（插入 NAME 而非 NAME()）——氚云 PI/NOW/TODAY 等仍带 () */
  parameterless?: boolean
  /**
   * 中缀关键字（氚云 AND/OR）：插入 `AND`/`OR` 不带括号，
   * 用法如 `{数字}>10 AND {数字}<100`，不是 `AND(...)`
   */
  infix?: boolean
}

/** 右栏/联想插入文本：中缀不带括号；函数为完整 `NAME()`（光标再移入括号内） */
export function formulaFnInsertText(fn: Pick<FormulaFn, 'name' | 'infix'>): string {
  if (fn.infix) return fn.name
  return `${fn.name}()`
}

/** 氚云系统字段（表单侧） */
export const SYSTEM_FORMULA_FIELDS: FormulaFieldRef[] = [
  { code: 'Name', label: '数据标题', group: 'system', tokenKind: 'text', fieldType: 'text' },
  {
    code: 'OwnerId',
    label: '拥有者',
    group: 'system',
    tokenKind: 'user',
    fieldType: 'user',
  },
  {
    code: 'CreatedBy',
    label: '创建人',
    group: 'system',
    tokenKind: 'user',
    fieldType: 'user',
  },
  {
    code: 'OwnerDeptId',
    label: '所属部门',
    group: 'system',
    tokenKind: 'dept',
    fieldType: 'dept',
  },
  {
    code: 'CreatedTime',
    label: '创建时间',
    group: 'system',
    tokenKind: 'date',
    fieldType: 'date',
  },
  {
    code: 'ModifiedTime',
    label: '修改时间',
    group: 'system',
    tokenKind: 'date',
    fieldType: 'date',
  },
  {
    code: 'Status',
    label: '数据状态',
    group: 'system',
    tokenKind: 'number',
    fieldType: 'number',
  },
]

/** 按字段类型 / group 解析 chip 分色 */
export function resolveFormulaTokenKind(
  ref?: Pick<FormulaFieldRef, 'tokenKind' | 'fieldType' | 'group' | 'code'>,
): FormulaTokenKind {
  if (ref?.tokenKind) return ref.tokenKind
  if (ref?.group === 'org' || ref?.group === 'role') return 'org'
  const t = String(ref?.fieldType || ref?.code || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  if (
    [
      'user',
      'users',
      'singleuser',
      'ownerid',
      'createdby',
      'member',
    ].includes(t)
  )
    return 'user'
  if (['dept', 'depts', 'singledept', 'ownerdeptid', 'department'].includes(t))
    return 'dept'
  if (
    [
      'date',
      'datetime',
      'createdtime',
      'modifiedtime',
      'time',
      'daterange',
    ].includes(t)
  )
    return 'date'
  if (
    [
      'number',
      'money',
      'amount',
      'rate',
      'status',
      'slider',
      'score',
      'percent',
    ].includes(t)
  )
    return 'number'
  if (['bool', 'switch', 'checkbox'].includes(t)) return 'bool'
  if (
    [
      'attachment',
      'file',
      'fileupload',
      'image',
      'imageupload',
      'address',
      'map',
      'location',
      'subtable',
      'any',
    ].includes(t)
  )
    return 'attachment'
  return 'text'
}

export const FORMULA_OPS = [
  '+',
  '-',
  '*',
  '/',
  '>',
  '<',
  '==',
  '!=',
  '<=',
  '>=',
] as const

/**
 * 氚云 fx 全量 62 函数（实录名单）
 * tip/example 供右栏点击后写入中栏说明区
 */
export const FORMULA_FUNCTIONS: FormulaFn[] = [
  // 逻辑
  {
    name: 'AND',
    tip: '逻辑与：两侧条件都为真时整体为 TRUE（中缀关键字，不带括号）',
    example: '{数字}>10 AND {数字}<100',
    category: 'logic',
    infix: true,
  },
  {
    name: 'OR',
    tip: '逻辑或：任一条件为真时整体为 TRUE（中缀关键字，不带括号）',
    example: '{数字}>10000 OR ISNULL({单行文本})',
    category: 'logic',
    infix: true,
  },
  {
    name: 'IF',
    tip: '条件为真返回值1，否则返回值2',
    example: 'IF({数字}>10000, \"高\", \"低\")',
    category: 'logic',
  },
  {
    name: 'CASE',
    tip: '按匹配值返回对应结果，可带默认值',
    example: 'CASE({状态}, 1, \"进行中\", 2, \"完成\", \"其他\")',
    category: 'logic',
  },
  // 时间
  { name: 'NOW', tip: '返回当前日期时间', example: 'NOW()', category: 'date' },
  { name: 'TODAY', tip: '返回当前日期', example: 'TODAY()', category: 'date' },
  {
    name: 'YEARS',
    tip: '计算两个日期之间的年数',
    example: 'YEARS({开始}, {结束})',
    category: 'date',
  },
  {
    name: 'DAYS',
    tip: '计算两个日期之间的天数',
    example: 'DAYS({开始}, {结束})',
    category: 'date',
  },
  {
    name: 'ADDDAY',
    tip: '日期加减天数',
    example: 'ADDDAY({创建时间}, 7)',
    category: 'date',
  },
  {
    name: 'ADDMONTH',
    tip: '日期加减月数',
    example: 'ADDMONTH({创建时间}, 1)',
    category: 'date',
  },
  {
    name: 'ADDYEAR',
    tip: '日期加减年数',
    example: 'ADDYEAR({创建时间}, 1)',
    category: 'date',
  },
  {
    name: 'DATE',
    tip: '由年/月/日构造日期',
    example: 'DATE(2026, 11, 25)',
    category: 'date',
  },
  { name: 'YEAR', tip: '取年份', example: 'YEAR({创建时间})', category: 'date' },
  { name: 'MONTH', tip: '取月份', example: 'MONTH({创建时间})', category: 'date' },
  { name: 'DAY', tip: '取日', example: 'DAY({创建时间})', category: 'date' },
  { name: 'HOUR', tip: '取小时', example: 'HOUR({创建时间})', category: 'date' },
  {
    name: 'MINUTE',
    tip: '取分钟',
    example: 'MINUTE({创建时间})',
    category: 'date',
  },
  {
    name: 'QUARTER',
    tip: '取季度',
    example: 'QUARTER({创建时间})',
    category: 'date',
  },
  {
    name: 'WEEKNUM',
    tip: '取周数',
    example: 'WEEKNUM({创建时间})',
    category: 'date',
  },
  {
    name: 'WEEKDAY',
    tip: '取星期',
    example: 'WEEKDAY({创建时间})',
    category: 'date',
  },
  {
    name: 'HOURS',
    tip: '计算两个时间之间的小时数',
    example: 'HOURS({开始}, {结束})',
    category: 'date',
  },
  {
    name: 'MINUTES',
    tip: '计算两个时间之间的分钟数',
    example: 'MINUTES({开始}, {结束})',
    category: 'date',
  },
  // 数学
  { name: 'COUNT', tip: '计数', example: 'COUNT({子表.数字})', category: 'math' },
  { name: 'SUM', tip: '求和', example: 'SUM({子表.数字})', category: 'math' },
  { name: 'AVG', tip: '平均值', example: 'AVG({子表.数字})', category: 'math' },
  { name: 'MAX', tip: '最大值', example: 'MAX({数字1}, {数字2})', category: 'math' },
  { name: 'MIN', tip: '最小值', example: 'MIN({数字1}, {数字2})', category: 'math' },
  {
    name: 'LARGE',
    tip: '第 k 大的值',
    example: 'LARGE({子表.数字}, 1)',
    category: 'math',
  },
  {
    name: 'SMALL',
    tip: '第 k 小的值',
    example: 'SMALL({子表.数字}, 1)',
    category: 'math',
  },
  {
    name: 'SUMIF',
    tip: '条件求和',
    example: 'SUMIF({子表.类型}, \"A\", {子表.金额})',
    category: 'math',
  },
  {
    name: 'COUNTIF',
    tip: '条件计数',
    example: 'COUNTIF({子表.类型}, \"A\")',
    category: 'math',
  },
  { name: 'SQRT', tip: '平方根', example: 'SQRT(16)', category: 'math' },
  { name: 'POWER', tip: '幂', example: 'POWER(2, 10)', category: 'math' },
  { name: 'LOG', tip: '对数', example: 'LOG(100, 10)', category: 'math' },
  { name: 'MOD', tip: '取余', example: 'MOD(10, 3)', category: 'math' },
  { name: 'COS', tip: '余弦', example: 'COS(0)', category: 'math' },
  { name: 'SIN', tip: '正弦', example: 'SIN(0)', category: 'math' },
  { name: 'ABS', tip: '绝对值', example: 'ABS(-5)', category: 'math' },
  { name: 'INT', tip: '向下取整', example: 'INT(3.9)', category: 'math' },
  {
    name: 'ROUND',
    tip: '四舍五入',
    example: 'ROUND(3.1415, 2)',
    category: 'math',
  },
  {
    name: 'FIXED',
    tip: '格式化为固定小数位文本',
    example: 'FIXED(3.1415, 2)',
    category: 'math',
  },
  {
    name: 'CEILING',
    tip: '向上取整到倍数',
    example: 'CEILING(2.1, 1)',
    category: 'math',
  },
  {
    name: 'FLOOR',
    tip: '向下取整到倍数',
    example: 'FLOOR(2.9, 1)',
    category: 'math',
  },
  { name: 'RAND', tip: '返回 0～1 随机数', example: 'RAND()', category: 'math' },
  {
    name: 'UPPERMONEY',
    tip: '金额转中文大写',
    example: 'UPPERMONEY({金额})',
    category: 'math',
  },
  { name: 'PI', tip: '圆周率', example: 'PI()', category: 'math' },
  // 其他
  {
    name: 'GETADDRESS',
    tip: '取地址控件的结构化信息',
    example: 'GETADDRESS({地址}, \"city\")',
    category: 'other',
  },
  {
    name: 'ISNULL',
    tip: '判断是否为空（空返回 TRUE）',
    example: 'ISNULL({单行文本})',
    category: 'other',
  },
  // 文本
  {
    name: 'CONTAINS',
    tip: '判断文本 1 是否包含文本 2（包含返回 TRUE，否则 FALSE）',
    example: 'CONTAINS(\"ABCDE\", \"BCD\")：返回 TRUE',
    category: 'text',
  },
  {
    name: 'STARTSWITH',
    tip: '判断是否以指定前缀开头',
    example: 'STARTSWITH({单行文本}, \"A\")',
    category: 'text',
  },
  { name: 'TRIM', tip: '去除首尾空格', example: 'TRIM({单行文本})', category: 'text' },
  {
    name: 'UNION',
    tip: '合并去重（集合）',
    example: 'UNION({人员多选}, {人员单选})',
    category: 'text',
  },
  {
    name: 'REPLACE',
    tip: '按位置替换文本',
    example: 'REPLACE({单行文本}, 1, 2, \"XY\")',
    category: 'text',
  },
  {
    name: 'SUBSTITUTE',
    tip: '替换指定子串',
    example: 'SUBSTITUTE({单行文本}, \"旧\", \"新\")',
    category: 'text',
  },
  { name: 'LEFT', tip: '取左侧字符', example: 'LEFT({单行文本}, 2)', category: 'text' },
  {
    name: 'RIGHT',
    tip: '取右侧字符',
    example: 'RIGHT({单行文本}, 2)',
    category: 'text',
  },
  {
    name: 'MID',
    tip: '取中间字符',
    example: 'MID({单行文本}, 2, 3)',
    category: 'text',
  },
  { name: 'LOWER', tip: '转小写', example: 'LOWER({单行文本})', category: 'text' },
  { name: 'UPPER', tip: '转大写', example: 'UPPER({单行文本})', category: 'text' },
  { name: 'TEXT', tip: '值转文本', example: 'TEXT({数字})', category: 'text' },
  { name: 'VALUE', tip: '文本转数字', example: 'VALUE(\"12.5\")', category: 'text' },
  {
    name: 'GETUNITNAME',
    tip: '取组织/部门名称',
    example: 'GETUNITNAME({所属部门})',
    category: 'text',
  },
  { name: 'LEN', tip: '文本长度', example: 'LEN({单行文本})', category: 'text' },
  {
    name: 'SEARCH',
    tip: '查找子串位置',
    example: 'SEARCH(\"B\", \"ABC\")',
    category: 'text',
  },
]

/** 分类顺序对齐氚云右栏 */
export const FORMULA_FN_CATEGORIES: {
  key: FormulaFn['category']
  label: string
}[] = [
  { key: 'logic', label: '逻辑函数' },
  { key: 'date', label: '时间函数' },
  { key: 'math', label: '数学函数' },
  { key: 'other', label: '其他函数' },
  { key: 'text', label: '文本函数' },
]

export function buildFieldCatalog(
  formFields: Array<{
    code?: string
    label?: string
    fieldType?: string
    tokenKind?: FormulaTokenKind
    group?: FormulaFieldRef['group']
  }> = [],
  extras: Array<{
    code?: string
    label?: string
    fieldType?: string
    tokenKind?: FormulaTokenKind
    group?: FormulaFieldRef['group']
  }> = [],
): FormulaCatalog {
  const business = (formFields || [])
    .map((f) => {
      const code = String(f.code || '')
      const group = f.group || 'business'
      const tokenKind =
        f.tokenKind ||
        resolveFormulaTokenKind({
          fieldType: f.fieldType,
          group,
          code,
        })
      return {
        code,
        label: String(f.label || f.code || ''),
        group,
        fieldType: f.fieldType,
        tokenKind,
      }
    })
    .filter((f) => f.code)
  const extraRefs = (extras || [])
    .map((f) => {
      const code = String(f.code || '')
      const group = f.group || 'org'
      return {
        code,
        label: String(f.label || f.code || ''),
        group,
        fieldType: f.fieldType,
        tokenKind:
          f.tokenKind ||
          resolveFormulaTokenKind({ fieldType: f.fieldType, group, code }),
      }
    })
    .filter((f) => f.code)
  return {
    system: SYSTEM_FORMULA_FIELDS,
    business,
    all: [...SYSTEM_FORMULA_FIELDS, ...business, ...extraRefs],
  }
}

/** 设计期联想项 */
export type FormulaHintItem = {
  label: string
  /** 插入文本：字段为 {label}，函数为 NAME()，关键字为字面量 */
  insert: string
  kind: 'field' | 'func' | 'keyword'
  tokenKind?: FormulaTokenKind
}

/** TRUE/FALSE/NULL + 中缀 AND/OR（氚云作关键字插入，不带括号） */
const FORMULA_KEYWORDS = ['TRUE', 'FALSE', 'NULL', 'AND', 'OR'] as const
const FORMULA_INFIX_NAMES = new Set(['AND', 'OR'])

export type FormulaHintOptions = {
  /** 字段匹配通道；默认 label，避免英文敲 code 带出中文名 */
  fieldMatch?: 'label' | 'code' | 'both'
  includeFunctions?: boolean
  includeKeywords?: boolean
  /** 光标前全文；若在字符串字面量内则不提示 */
  textBeforeCaret?: string
  limit?: number
}

/** 光标是否落在未闭合的 "…" / '…' 内（氚云：字符串内无联想） */
export function isInsideFormulaString(textBeforeCaret: string): boolean {
  let inDouble = false
  let inSingle = false
  const s = String(textBeforeCaret || '')
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '\\') {
      i++
      continue
    }
    if (!inSingle && ch === '"') inDouble = !inDouble
    else if (!inDouble && ch === "'") inSingle = !inSingle
  }
  return inDouble || inSingle
}

/**
 * 联想前缀是否可触发（对齐氚云：仅标识符边界）
 * - 纯数字 / 数字小数 → 不触发（正在输入字面量）
 * - 前缀前一字符须为边界：行首、空白、运算符、括号、逗号
 */
export function isFormulaHintTriggerPrefix(
  prefix: string,
  textBeforeCaret?: string,
): boolean {
  const q = String(prefix || '')
  if (!q) return false
  /* 纯数字字面量续写 */
  if (/^\d+(\.\d*)?$/.test(q)) return false
  if (textBeforeCaret == null) return true
  const full = String(textBeforeCaret)
  if (!full.endsWith(q)) return true
  const before = full.slice(0, full.length - q.length)
  if (!before.length) return true
  const prev = before[before.length - 1]
  /* 边界：空白 / 运算符 / 括号 / 逗号 / 花括号外 */
  if (/[\s+\-*/%<>=!&,(|]/.test(prev)) return true
  /* 中文运算符偶发全角：仍拦非边界 */
  return false
}

function hintTextMatch(hay: string, needle: string, asciiStrict: boolean): boolean {
  const h = hay.toLowerCase()
  const n = needle.toLowerCase()
  /* 纯 ASCII 前缀：startsWith，避免 S 命中 FALSE 里的 S、Owner 误伤 */
  if (asciiStrict) return h.startsWith(n)
  return h.includes(n)
}

/** 按前缀匹配字段 / 函数 / 关键字（氚云 showHint） */
export function matchFormulaHints(
  prefix: string,
  catalog: FormulaCatalog,
  limitOrOpts: number | FormulaHintOptions = 20,
): FormulaHintItem[] {
  const opts: FormulaHintOptions =
    typeof limitOrOpts === 'number' ? { limit: limitOrOpts } : limitOrOpts || {}
  const limit = opts.limit ?? 20
  const fieldMatch = opts.fieldMatch ?? 'label'
  const includeFunctions = opts.includeFunctions !== false
  const includeKeywords = opts.includeKeywords !== false

  if (opts.textBeforeCaret != null && isInsideFormulaString(opts.textBeforeCaret)) {
    return []
  }

  const q = String(prefix || '').trim()
  if (!q) return []
  if (!isFormulaHintTriggerPrefix(q, opts.textBeforeCaret)) return []

  const ql = q.toLowerCase()
  const asciiStrict = /^[A-Za-z0-9_]+$/.test(q)
  const out: FormulaHintItem[] = []
  const seen = new Set<string>()

  const push = (item: FormulaHintItem) => {
    const key = `${item.kind}::${item.insert}`
    if (seen.has(key)) return
    seen.add(key)
    out.push(item)
  }

  for (const f of catalog.all || []) {
    const byLabel = hintTextMatch(f.label, ql, asciiStrict)
    const byCode = hintTextMatch(f.code, ql, asciiStrict)
    const hit =
      fieldMatch === 'label'
        ? byLabel
        : fieldMatch === 'code'
          ? byCode
          : byLabel || byCode
    if (hit) {
      push({
        label: f.label,
        insert: `{${f.label}}`,
        kind: 'field',
        tokenKind: resolveFormulaTokenKind(f),
      })
    }
    if (out.length >= limit) return out
  }

  if (includeKeywords) {
    for (const kw of FORMULA_KEYWORDS) {
      if (hintTextMatch(kw, ql, asciiStrict)) {
        push({ label: kw, insert: kw, kind: 'keyword' })
      }
      if (out.length >= limit) return out
    }
  }

  if (includeFunctions) {
    for (const fn of FORMULA_FUNCTIONS) {
      /* AND/OR 已作 keyword 插入，避免再出 AND( */
      if (fn.infix || FORMULA_INFIX_NAMES.has(fn.name)) continue
      if (hintTextMatch(fn.name, ql, asciiStrict)) {
        push({
          label: fn.name,
          insert: formulaFnInsertText(fn),
          kind: 'func',
        })
      }
      if (out.length >= limit) return out
    }
  }
  return out
}

/** 设计期校验结果（对齐氚云「校验信息」） */
export type FormulaValidateResult = {
  ok: boolean
  /** 完整文案，如「校验信息：IF函数必须是三个参数」 */
  message?: string
  /** 推断的结果类型（有目标类型校验时） */
  resultType?: FormulaResultType
}

/**
 * 计算公式期望 / 推断结果类型
 * 对齐氚云 formula-editor `resultType`: text | date | number | bool
 */
export type FormulaResultType = 'text' | 'number' | 'date' | 'bool'

/**
 * 运算数细粒度参数类型（对齐氚云 `Os.Type.ParamType`）
 * 等号两侧必须**精确一致**；`>`/`<` 仅允许 number|date 且两侧一致。
 */
export type FormulaParamType =
  | 'text'
  | 'number'
  | 'date'
  | 'bool'
  | 'singleuser'
  | 'multiuser'
  | 'singledept'
  | 'multidept'
  | 'attachment'
  | 'address'
  | 'map'
  | 'any'

export type FormulaValidateOptions = {
  /**
   * 赋值目标控件的期望结果类型。
   * 氚云确定时走 `validateFormulaExpression` / compiler.validate(..., resultType)；
   * 不一致文案：`公式结果要求返回数据类型为X，结果返回Y`
   */
  targetResultType?: FormulaResultType | string | null
  /** 字段目录：推断 `{字段}` 的类型 */
  catalog?: FormulaCatalog
}

/** 控件 fieldType / node.type → 公式结果类型（粗粒度，用于目标控件赋值） */
export function fieldTypeToFormulaResultType(
  fieldType?: string | null,
): FormulaResultType | undefined {
  const param = fieldTypeToFormulaParamType(fieldType)
  if (!param || param === 'any') return undefined
  return paramTypeToResultType(param)
}

/**
 * 控件 fieldType / tokenKind / group → 运算数 paramType
 * 对齐氚云 fields[].paramType（singleuser / singledept / date / number / …）
 */
export function fieldTypeToFormulaParamType(
  fieldType?: string | null,
  extras?: { tokenKind?: FormulaTokenKind; group?: FormulaFieldRef['group']; code?: string },
): FormulaParamType {
  const t = String(fieldType || extras?.code || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
  if (
    [
      'singleuser',
      'user',
      'ownerid',
      'createdby',
      'member',
      'staff',
      'employee',
    ].includes(t)
  ) {
    return 'singleuser'
  }
  if (['multiuser', 'users', 'members'].includes(t)) return 'multiuser'
  if (
    ['singledept', 'dept', 'department', 'ownerdeptid', 'orgunit'].includes(t)
  ) {
    return 'singledept'
  }
  if (['multidept', 'depts', 'departments'].includes(t)) return 'multidept'
  if (
    [
      'number',
      'formula',
      'summary',
      'rate',
      'slider',
      'status',
      'money',
      'amount',
      'score',
      'percent',
    ].includes(t)
  ) {
    return 'number'
  }
  if (
    [
      'date',
      'datetime',
      'daterange',
      'time',
      'createdtime',
      'modifiedtime',
    ].includes(t)
  ) {
    return 'date'
  }
  if (['bool', 'boolean', 'switch'].includes(t)) return 'bool'
  /* 氚云复选框 paramType=text；图标选择存图标名字符串 */
  if (t === 'checkbox' || t === 'iconselect') return 'text'
  if (
    ['attachment', 'file', 'fileupload', 'image', 'imageupload'].includes(t)
  ) {
    return 'attachment'
  }
  if (t === 'address') return 'address'
  if (['map', 'location'].includes(t)) return 'map'
  if (['multitext', 'textarea'].includes(t)) return 'text'
  if (['subtable', 'sublist', 'any'].includes(t)) return 'any'

  if (extras?.tokenKind === 'user') return 'singleuser'
  if (extras?.tokenKind === 'dept') return 'singledept'
  if (extras?.tokenKind === 'date') return 'date'
  if (extras?.tokenKind === 'number') return 'number'
  if (extras?.tokenKind === 'bool') return 'bool'
  if (extras?.tokenKind === 'attachment') return 'attachment'
  /*
   * 组织/角色 chip：氚云 registerOrgs 写 paramType:text，但人员字段==组织人
   * 会因 人员单选≠文本 被拦。Scorpio 将无 fieldType 的 org/role 视为人员单选，
   * 部门节点请显式传 fieldType:'dept'。
   */
  if (extras?.group === 'org' || extras?.group === 'role') return 'singleuser'
  if (extras?.tokenKind === 'org') return 'singleuser'

  return 'text'
}

/** paramType → 粗粒度 resultType（目标赋值 / 结果推断） */
export function paramTypeToResultType(p: FormulaParamType): FormulaResultType {
  switch (p) {
    case 'number':
      return 'number'
    case 'date':
      return 'date'
    case 'bool':
      return 'bool'
    default:
      return 'text'
  }
}

/** 运算数类型中文名（对齐氚云 id(ParamType)：时间/逻辑/人员单选…） */
export function formulaParamTypeLabel(t: FormulaParamType | string): string {
  switch (String(t).toLowerCase()) {
    case 'number':
      return '数字'
    case 'date':
    case 'datetime':
      return '时间'
    case 'bool':
    case 'boolean':
      return '逻辑'
    case 'singleuser':
      return '人员单选'
    case 'multiuser':
      return '人员多选'
    case 'singledept':
      return '部门单选'
    case 'multidept':
      return '部门多选'
    case 'attachment':
      return '附件'
    case 'address':
      return '地址'
    case 'map':
      return '定位'
    case 'any':
      return '不限'
    case 'text':
    case 'multitext':
    default:
      return '文本'
  }
}

/** 结果类型中文名（对齐氚云 FormulaCalcTypeText / 控件语义） */
export function formulaResultTypeLabel(t: FormulaResultType | string): string {
  switch (String(t).toLowerCase()) {
    case 'number':
      return '数字'
    case 'date':
    case 'datetime':
      return '日期'
    case 'bool':
    case 'boolean':
      return '是否'
    case 'text':
    default:
      return '文本'
  }
}

const FN_ARITY: Record<string, { min: number; max: number }> = {
  IF: { min: 3, max: 3 },
  AND: { min: 1, max: 99 },
  OR: { min: 1, max: 99 },
  CASE: { min: 3, max: 99 },
  ISNULL: { min: 1, max: 1 },
  ABS: { min: 1, max: 1 },
  SUM: { min: 1, max: 2 },
  AVG: { min: 1, max: 1 },
  COUNT: { min: 1, max: 1 },
  MAX: { min: 1, max: 99 },
  MIN: { min: 1, max: 99 },
  ROUND: { min: 1, max: 2 },
  CEILING: { min: 1, max: 2 },
  FLOOR: { min: 1, max: 2 },
  POWER: { min: 2, max: 2 },
  MOD: { min: 2, max: 2 },
  LOG: { min: 1, max: 2 },
  SQRT: { min: 1, max: 1 },
  INT: { min: 1, max: 1 },
  COS: { min: 1, max: 1 },
  SIN: { min: 1, max: 1 },
  FIXED: { min: 1, max: 2 },
  LARGE: { min: 2, max: 2 },
  SMALL: { min: 2, max: 2 },
  SUMIF: { min: 2, max: 3 },
  COUNTIF: { min: 2, max: 2 },
  CONTAINS: { min: 2, max: 2 },
  STARTSWITH: { min: 2, max: 2 },
  TRIM: { min: 1, max: 1 },
  LEFT: { min: 2, max: 2 },
  RIGHT: { min: 2, max: 2 },
  MID: { min: 3, max: 3 },
  LEN: { min: 1, max: 1 },
  LOWER: { min: 1, max: 1 },
  UPPER: { min: 1, max: 1 },
  TEXT: { min: 1, max: 2 },
  VALUE: { min: 1, max: 1 },
  SEARCH: { min: 2, max: 3 },
  REPLACE: { min: 3, max: 4 },
  SUBSTITUTE: { min: 3, max: 4 },
  UNION: { min: 1, max: 99 },
  GETUNITNAME: { min: 1, max: 1 },
  GETADDRESS: { min: 1, max: 1 },
  YEARS: { min: 2, max: 2 },
  DAYS: { min: 2, max: 2 },
  ADDDAY: { min: 2, max: 2 },
  ADDMONTH: { min: 2, max: 2 },
  ADDYEAR: { min: 2, max: 2 },
  DATE: { min: 3, max: 3 },
  YEAR: { min: 1, max: 1 },
  MONTH: { min: 1, max: 1 },
  DAY: { min: 1, max: 1 },
  HOUR: { min: 1, max: 1 },
  MINUTE: { min: 1, max: 1 },
  QUARTER: { min: 1, max: 1 },
  WEEKNUM: { min: 1, max: 1 },
  WEEKDAY: { min: 1, max: 1 },
  HOURS: { min: 2, max: 2 },
  MINUTES: { min: 2, max: 2 },
  UPPERMONEY: { min: 1, max: 1 },
  NOW: { min: 0, max: 0 },
  TODAY: { min: 0, max: 0 },
  PI: { min: 0, max: 0 },
  RAND: { min: 0, max: 0 },
}

function countTopLevelArgs(inside: string): number {
  const s = String(inside || '').trim()
  if (!s) return 0
  let depth = 0
  let inStr: '"' | "'" | null = null
  let parts = 1
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      if (ch === inStr && s[i - 1] !== '\\') inStr = null
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = ch
      continue
    }
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (ch === ',' && depth === 0) parts++
  }
  return parts
}

function findMatchingParen(src: string, openIdx: number): number {
  let depth = 0
  let inStr: '"' | "'" | null = null
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i]
    if (inStr) {
      if (ch === inStr && src[i - 1] !== '\\') inStr = null
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = ch
      continue
    }
    if (ch === '(') depth++
    else if (ch === ')') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

const BINARY_OPS = new Set([
  '+',
  '-',
  '*',
  '/',
  '>',
  '<',
  '=',
  '!',
  '&',
  '|',
])

const KEYWORD_OPS = new Set(['AND', 'OR'])

const FN_RESULT_TYPE: Record<string, FormulaResultType> = {
  IF: 'text',
  AND: 'bool',
  OR: 'bool',
  CASE: 'text',
  ISNULL: 'bool',
  ABS: 'number',
  SUM: 'number',
  AVG: 'number',
  COUNT: 'number',
  MAX: 'number',
  MIN: 'number',
  ROUND: 'number',
  CEILING: 'number',
  FLOOR: 'number',
  POWER: 'number',
  MOD: 'number',
  LOG: 'number',
  SQRT: 'number',
  INT: 'number',
  COS: 'number',
  SIN: 'number',
  FIXED: 'text',
  LARGE: 'number',
  SMALL: 'number',
  SUMIF: 'number',
  COUNTIF: 'number',
  CONTAINS: 'bool',
  STARTSWITH: 'bool',
  TRIM: 'text',
  LEFT: 'text',
  RIGHT: 'text',
  MID: 'text',
  LEN: 'number',
  LOWER: 'text',
  UPPER: 'text',
  TEXT: 'text',
  VALUE: 'number',
  SEARCH: 'number',
  REPLACE: 'text',
  SUBSTITUTE: 'text',
  UNION: 'text',
  GETUNITNAME: 'text',
  GETADDRESS: 'text',
  YEARS: 'number',
  DAYS: 'number',
  ADDDAY: 'date',
  ADDMONTH: 'date',
  ADDYEAR: 'date',
  DATE: 'date',
  YEAR: 'number',
  MONTH: 'number',
  DAY: 'number',
  HOUR: 'number',
  MINUTE: 'number',
  QUARTER: 'number',
  WEEKNUM: 'number',
  WEEKDAY: 'number',
  HOURS: 'number',
  MINUTES: 'number',
  UPPERMONEY: 'text',
  NOW: 'date',
  TODAY: 'date',
  PI: 'number',
  RAND: 'number',
  TRUE: 'bool',
  FALSE: 'bool',
}

type FormulaLexKind = 'operand' | 'op' | 'comma' | 'lparen' | 'rparen'

type FormulaLexToken = {
  kind: FormulaLexKind
  raw: string
  /** 粗粒度：目标赋值 / 结果推断 */
  resultType?: FormulaResultType
  /** 细粒度：运算符两侧校验（对齐氚云 ParamType） */
  paramType?: FormulaParamType
}

function catalogFieldRef(
  catalog: FormulaCatalog | undefined,
  key: string,
): FormulaFieldRef | undefined {
  const raw = key.trim()
  const pool = catalog?.all?.length
    ? catalog.all
    : SYSTEM_FORMULA_FIELDS
  return pool.find(
    (f) =>
      f.code === raw ||
      f.label === raw ||
      f.code.endsWith(`.${raw}`) ||
      /* display 可能是「子表.列名」 */
      f.label.replace(/\s/g, '') === raw.replace(/\s/g, ''),
  )
}

function catalogFieldParamType(
  catalog: FormulaCatalog | undefined,
  key: string,
): FormulaParamType {
  const hit = catalogFieldRef(catalog, key)
  if (!hit) {
    /* org:uuid / role:uuid 裸 code */
    if (/^(org|role):/i.test(key)) return 'singleuser'
    /*
     * 目录未收录的 `{字段}`：用 any，避免无 catalog 时把业务字段误判成文本
     * （系统字段仍走 SYSTEM_FORMULA_FIELDS，创建人等可严格校验）
     */
    return 'any'
  }
  return fieldTypeToFormulaParamType(hit.fieldType, {
    tokenKind: hit.tokenKind,
    group: hit.group,
    code: hit.code,
  })
}

function catalogFieldType(
  catalog: FormulaCatalog | undefined,
  key: string,
): FormulaResultType | undefined {
  const hit = catalogFieldRef(catalog, key)
  if (!hit) return undefined
  return paramTypeToResultType(
    fieldTypeToFormulaParamType(hit.fieldType, {
      tokenKind: hit.tokenKind,
      group: hit.group,
      code: hit.code,
    }),
  )
}

function isDateLiteral(s: string): boolean {
  const v = s.trim()
  if (
    /^\d{4}[-/]\d{1,2}[-/]\d{1,2}([ T]\d{1,2}:\d{2}(:\d{2})?)?$/.test(v)
  ) {
    const t = Date.parse(v.replace(/-/g, '/'))
    return Number.isFinite(t)
  }
  return false
}

/** 一元 ± 数字：仅在非「操作数之后」的位置成立 */
function isUnaryNumericSignContext(tokens: FormulaLexToken[]): boolean {
  if (!tokens.length) return true
  const prev = tokens[tokens.length - 1]!
  return (
    prev.kind === 'comma' ||
    prev.kind === 'lparen' ||
    prev.kind === 'op'
  )
}

/**
 * 轻量词法：检出「两个操作数相邻且无运算符」
 * 对齐氚云后端 validateFormulaExpression 文案「表达式间缺少运算符」
 */
function lexFormulaTokens(
  expr: string,
  catalog?: FormulaCatalog,
): { tokens: FormulaLexToken[]; error?: string } {
  const tokens: FormulaLexToken[] = []
  let i = 0
  const knownFn = new Set(FORMULA_FUNCTIONS.map((f) => f.name.toUpperCase()))

  const peek = () => expr[i]
  const skipWs = () => {
    while (
      i < expr.length &&
      (/\s/.test(expr[i]) || expr[i] === '\u200b' || expr[i] === '\u00a0')
    ) {
      i++
    }
  }

  while (i < expr.length) {
    skipWs()
    if (i >= expr.length) break
    const ch = peek()

    if (ch === ',') {
      tokens.push({ kind: 'comma', raw: ',' })
      i++
      continue
    }
    if (ch === '(') {
      tokens.push({ kind: 'lparen', raw: '(' })
      i++
      continue
    }
    if (ch === ')') {
      tokens.push({ kind: 'rparen', raw: ')' })
      i++
      continue
    }

    /* 多字符比较 / 逻辑 */
    if (expr.startsWith('>=', i) || expr.startsWith('<=', i) || expr.startsWith('==', i) || expr.startsWith('!=', i) || expr.startsWith('<>', i)) {
      tokens.push({ kind: 'op', raw: expr.slice(i, i + 2) })
      i += 2
      continue
    }

    /* 字段 {…} */
    if (ch === '{') {
      const end = expr.indexOf('}', i + 1)
      if (end < 0) {
        return { tokens, error: '校验信息：花括号不匹配' }
      }
      const key = expr.slice(i + 1, end).replace(/\u00a0/g, ' ').trim()
      const paramType = catalogFieldParamType(catalog, key)
      tokens.push({
        kind: 'operand',
        raw: expr.slice(i, end + 1),
        paramType,
        resultType: catalogFieldType(catalog, key) || paramTypeToResultType(paramType),
      })
      i = end + 1
      continue
    }

    /* 字符串 —— 氚云字面量 paramType 恒为 text（即使长得像日期） */
    if (ch === '"' || ch === "'") {
      const quote = ch
      let j = i + 1
      let ok = false
      while (j < expr.length) {
        if (expr[j] === '\\') {
          j += 2
          continue
        }
        if (expr[j] === quote) {
          ok = true
          break
        }
        j++
      }
      if (!ok) return { tokens, error: '校验信息：字符串引号不匹配' }
      const lit = expr.slice(i + 1, j)
      tokens.push({
        kind: 'operand',
        raw: expr.slice(i, j + 1),
        paramType: 'text',
        /* 纯字面量赋给日期控件时，仍允许按日期形态推断 resultType */
        resultType: isDateLiteral(lit) ? 'date' : 'text',
      })
      i = j + 1
      continue
    }

    /*
     * 数字（含一元 ±）：出现在表达式开头 / 逗号后 / 左括号后 / 运算符后，
     * 如 ADDDAY(x, -7)。否则 `-` 仍走二元运算符。
     */
    const unarySign =
      (ch === '-' || ch === '+') &&
      /[0-9.]/.test(expr[i + 1] || '') &&
      isUnaryNumericSignContext(tokens)
    if (
      unarySign ||
      /[0-9]/.test(ch) ||
      (ch === '.' && /[0-9]/.test(expr[i + 1] || ''))
    ) {
      let j = i
      if (expr[j] === '-' || expr[j] === '+') j++
      while (j < expr.length && /[0-9.]/.test(expr[j]!)) j++
      tokens.push({
        kind: 'operand',
        raw: expr.slice(i, j),
        paramType: 'number',
        resultType: 'number',
      })
      i = j
      continue
    }

    if (BINARY_OPS.has(ch)) {
      tokens.push({ kind: 'op', raw: ch })
      i++
      continue
    }

    /* 标识符 / 函数 / AND OR */
    if (/[A-Za-z_\u4e00-\u9fff]/.test(ch)) {
      let j = i
      while (j < expr.length && /[A-Za-z0-9_\u4e00-\u9fff]/.test(expr[j])) j++
      const name = expr.slice(i, j)
      const upper = name.toUpperCase()
      let k = j
      while (k < expr.length && /\s/.test(expr[k])) k++
      /* 函数调用 NAME( */
      if (expr[k] === '(' && (knownFn.has(upper) || KEYWORD_OPS.has(upper))) {
        const openIdx = k
        const closeIdx = findMatchingParen(expr, openIdx)
        if (closeIdx < 0) {
          return { tokens, error: `校验信息：${upper}函数括号不匹配` }
        }
        const inside = expr.slice(openIdx + 1, closeIdx)
        const args = splitTopLevelArgs(inside)
        /*
         * 递归校验每个实参（对齐氚云：IF(创建人=="x",…) 仍要拦类型）
         * 否则整段 IF(…) 会被收成一个 operand，内部比较逃逸
         */
        for (const arg of args) {
          const trimmed = String(arg || '').trim()
          if (!trimmed) continue
          const nested = lexFormulaTokens(trimmed, catalog)
          if (nested.error) return { tokens, error: nested.error }
          const missing = checkMissingOperators(nested.tokens)
          if (missing) return { tokens, error: missing }
          const typed = checkOperatorParamTypes(nested.tokens)
          if (typed.error) return { tokens, error: typed.error }
        }
        let resultType = FN_RESULT_TYPE[upper] || 'text'
        let paramType: FormulaParamType = resultType
        if (upper === 'IF') {
          /* IF(cond, a, b) → 取 a/b 推断 */
          if (args.length >= 2) {
            const a = inferExprParamType(args[1], catalog)
            const b = args[2] ? inferExprParamType(args[2], catalog) : a
            paramType = a === b ? a : 'text'
            resultType = paramTypeToResultType(paramType)
          }
        }
        tokens.push({
          kind: 'operand',
          raw: expr.slice(i, closeIdx + 1),
          paramType,
          resultType,
        })
        i = closeIdx + 1
        continue
      }
      if (KEYWORD_OPS.has(upper)) {
        tokens.push({ kind: 'op', raw: upper })
        i = j
        continue
      }
      if (upper === 'TRUE' || upper === 'FALSE') {
        tokens.push({
          kind: 'operand',
          raw: name,
          paramType: 'bool',
          resultType: 'bool',
        })
        i = j
        continue
      }
      if (upper === 'NULL') {
        tokens.push({
          kind: 'operand',
          raw: name,
          paramType: 'text',
          resultType: 'text',
        })
        i = j
        continue
      }
      /* 裸标识当文本操作数（少见） */
      tokens.push({
        kind: 'operand',
        raw: name,
        paramType: 'text',
        resultType: 'text',
      })
      i = j
      continue
    }

    return {
      tokens,
      error: `校验信息：存在无法识别的字符`,
    }
  }

  return { tokens }
}

function splitTopLevelArgs(inside: string): string[] {
  const s = String(inside || '')
  if (!s.trim()) return []
  const parts: string[] = []
  let depth = 0
  let inStr: '"' | "'" | null = null
  let start = 0
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (inStr) {
      if (ch === inStr && s[i - 1] !== '\\') inStr = null
      continue
    }
    if (ch === '"' || ch === "'") {
      inStr = ch
      continue
    }
    if (ch === '(') depth++
    else if (ch === ')') depth = Math.max(0, depth - 1)
    else if (ch === ',' && depth === 0) {
      parts.push(s.slice(start, i))
      start = i + 1
    }
  }
  parts.push(s.slice(start))
  return parts
}

function checkMissingOperators(tokens: FormulaLexToken[]): string | null {
  let prevOperand = false
  for (const tok of tokens) {
    if (tok.kind === 'operand') {
      if (prevOperand) {
        return '校验信息：表达式间缺少运算符'
      }
      prevOperand = true
      continue
    }
    if (tok.kind === 'op' || tok.kind === 'comma') {
      prevOperand = false
      continue
    }
    if (tok.kind === 'lparen') {
      prevOperand = false
      continue
    }
    if (tok.kind === 'rparen') {
      /* `)(` 或 `){field}` → 缺运算符 */
      prevOperand = true
    }
  }
  return null
}

function inferFromTokens(tokens: FormulaLexToken[]): FormulaResultType {
  if (!tokens.length) return 'text'
  const hasCompare = tokens.some(
    (t) =>
      t.kind === 'op' &&
      ['>', '<', '>=', '<=', '=', '==', '!=', '<>', 'AND', 'OR'].includes(t.raw),
  )
  if (hasCompare) return 'bool'
  const hasArith = tokens.some(
    (t) => t.kind === 'op' && ['+', '-', '*', '/'].includes(t.raw),
  )
  if (hasArith) {
    /* 纯字符串用 + 拼接在氚云也常见，但默认按数字算式 */
    const operandTypes = tokens
      .filter((t) => t.kind === 'operand')
      .map((t) => t.resultType || 'text')
    if (operandTypes.every((t) => t === 'text') && tokens.some((t) => t.raw === '+')) {
      return 'text'
    }
    if (operandTypes.some((t) => t === 'date')) return 'date'
    return 'number'
  }
  const operands = tokens.filter((t) => t.kind === 'operand')
  if (operands.length === 1) return operands[0].resultType || 'text'
  if (operands.length > 0) return operands[operands.length - 1].resultType || 'text'
  return 'text'
}

function inferExprParamType(
  expr: string,
  catalog?: FormulaCatalog,
): FormulaParamType {
  const { tokens, error } = lexFormulaTokens(String(expr || '').trim(), catalog)
  if (error || !tokens.length) return 'text'
  const typed = checkOperatorParamTypes(tokens)
  if (typed.paramType) return typed.paramType
  const opd = tokens.filter((t) => t.kind === 'operand')
  if (opd.length === 1) return opd[0].paramType || 'text'
  return paramTypeToResultType(opd[opd.length - 1]?.paramType || 'text') ===
    'bool'
    ? 'bool'
    : opd[opd.length - 1]?.paramType || 'text'
}

function normalizeTargetResultType(
  raw?: string | null,
): FormulaResultType | undefined {
  if (!raw) return undefined
  const t = String(raw).toLowerCase()
  if (t === 'number' || t === 'text' || t === 'date' || t === 'bool') return t
  return fieldTypeToFormulaResultType(t)
}

const EQ_OPS = new Set(['=', '==', '!=', '<>'])
const REL_OPS = new Set(['>', '<', '>=', '<='])
const ARITH_NUM_OPS = new Set(['*', '-', '/'])
const LOGIC_OPS = new Set(['AND', 'OR'])

/**
 * 运算符两侧 paramType 校验（对齐氚云 compiler OperatorsMap.validate / _operatorValidate）
 */
function checkBinaryParamTypes(
  op: string,
  left: FormulaParamType,
  right: FormulaParamType,
): string | null {
  const L = formulaParamTypeLabel(left)
  const R = formulaParamTypeLabel(right)
  /* 未收录字段 any：不参与严格比对（对齐「目录不全时不误杀」） */
  if (left === 'any' || right === 'any') return null

  if (EQ_OPS.has(op)) {
    if (left !== right) {
      return `校验信息：操作符 "${op}" 要求参数类型一致，现在传入为 参数类型：${L} ${op} 参数类型：${R}`
    }
    return null
  }

  if (REL_OPS.has(op)) {
    const okSide = (p: FormulaParamType) => p === 'number' || p === 'date'
    if (!okSide(left) || !okSide(right)) {
      return `校验信息：操作符 "${op}" 要求参数类型是数字或时间，现在传入为 参数类型：${L} ${op} 参数类型：${R}`
    }
    if (left !== right) {
      return `校验信息：操作符 "${op}" 要求参数类型一致，现在传入为 参数类型：${L} ${op} 参数类型：${R}`
    }
    return null
  }

  if (ARITH_NUM_OPS.has(op)) {
    if (left !== 'number' || right !== 'number') {
      const badIdx = left !== 'number' ? 1 : 2
      const bad = badIdx === 1 ? left : right
      const badLabel = formulaParamTypeLabel(bad)
      /* 氚云对字段会带上 {名}；字面量则无。设计期统一用类型即可 */
      return `校验信息：操作符 "${op}" 参数错误：\n第${badIdx}个参数要求是【类型：数字】，传入的是【类型：${badLabel}】`
    }
    return null
  }

  if (LOGIC_OPS.has(op)) {
    if (left !== 'bool' || right !== 'bool') {
      const badIdx = left !== 'bool' ? 1 : 2
      const badLabel = formulaParamTypeLabel(badIdx === 1 ? left : right)
      return `校验信息：操作符 "${op}" 参数错误：\n第${badIdx}个参数要求是【类型：逻辑】，传入的是【类型：${badLabel}】`
    }
    return null
  }

  /* + ：氚云 inputType=any，不拦 */
  return null
}

function binaryOpOutputType(
  op: string,
  left: FormulaParamType,
  right: FormulaParamType,
): FormulaParamType {
  if (EQ_OPS.has(op) || REL_OPS.has(op) || LOGIC_OPS.has(op)) return 'bool'
  if (op === '+') {
    if (left === 'number' && right === 'number') return 'number'
    if (left === 'text' && right === 'text') return 'text'
    return 'number'
  }
  if (ARITH_NUM_OPS.has(op)) return 'number'
  return left
}

/**
 * 在词法 token 流上做运算符类型检查（递归下降）
 * 优先级：OR < AND < 比较 < +− < * /
 */
function checkOperatorParamTypes(
  tokens: FormulaLexToken[],
): { error?: string; paramType?: FormulaParamType } {
  let i = 0

  const peek = () => tokens[i]
  const consume = () => tokens[i++]

  function parsePrimary(): { error?: string; paramType: FormulaParamType } {
    const t = peek()
    if (!t) return { paramType: 'text', error: '校验信息：表达式不完整' }
    if (t.kind === 'operand') {
      consume()
      return { paramType: t.paramType || 'text' }
    }
    if (t.kind === 'lparen') {
      consume()
      const inner = parseOr()
      if (inner.error) return inner
      if (peek()?.kind === 'rparen') consume()
      else return { paramType: 'text', error: '校验信息：括号不匹配' }
      return inner
    }
    return { paramType: 'text', error: '校验信息：表达式不完整' }
  }

  function parseMul(): { error?: string; paramType: FormulaParamType } {
    let left = parsePrimary()
    if (left.error) return left
    while (peek()?.kind === 'op' && (peek()!.raw === '*' || peek()!.raw === '/')) {
      const op = consume()!.raw
      const right = parsePrimary()
      if (right.error) return right
      const err = checkBinaryParamTypes(op, left.paramType, right.paramType)
      if (err) return { paramType: 'number', error: err }
      left = {
        paramType: binaryOpOutputType(op, left.paramType, right.paramType),
      }
    }
    return left
  }

  function parseAdd(): { error?: string; paramType: FormulaParamType } {
    let left = parseMul()
    if (left.error) return left
    while (
      peek()?.kind === 'op' &&
      (peek()!.raw === '+' || peek()!.raw === '-')
    ) {
      const op = consume()!.raw
      const right = parseMul()
      if (right.error) return right
      const err = checkBinaryParamTypes(op, left.paramType, right.paramType)
      if (err) return { paramType: 'number', error: err }
      left = {
        paramType: binaryOpOutputType(op, left.paramType, right.paramType),
      }
    }
    return left
  }

  function parseCmp(): { error?: string; paramType: FormulaParamType } {
    let left = parseAdd()
    if (left.error) return left
    while (
      peek()?.kind === 'op' &&
      (EQ_OPS.has(peek()!.raw) || REL_OPS.has(peek()!.raw))
    ) {
      const op = consume()!.raw
      const right = parseAdd()
      if (right.error) return right
      const err = checkBinaryParamTypes(op, left.paramType, right.paramType)
      if (err) return { paramType: 'bool', error: err }
      left = { paramType: 'bool' }
    }
    return left
  }

  function parseAnd(): { error?: string; paramType: FormulaParamType } {
    let left = parseCmp()
    if (left.error) return left
    while (peek()?.kind === 'op' && peek()!.raw === 'AND') {
      const op = consume()!.raw
      const right = parseCmp()
      if (right.error) return right
      const err = checkBinaryParamTypes(op, left.paramType, right.paramType)
      if (err) return { paramType: 'bool', error: err }
      left = { paramType: 'bool' }
    }
    return left
  }

  function parseOr(): { error?: string; paramType: FormulaParamType } {
    let left = parseAnd()
    if (left.error) return left
    while (peek()?.kind === 'op' && peek()!.raw === 'OR') {
      const op = consume()!.raw
      const right = parseAnd()
      if (right.error) return right
      const err = checkBinaryParamTypes(op, left.paramType, right.paramType)
      if (err) return { paramType: 'bool', error: err }
      left = { paramType: 'bool' }
    }
    return left
  }

  if (!tokens.length) return {}
  const result = parseOr()
  /* 允许尾部未消费的 comma（函数参数场景外层不会走到这里） */
  if (result.error) return { error: result.error, paramType: result.paramType }
  return { paramType: result.paramType }
}

/**
 * 设计期公式校验（对齐氚云 validate / validateFormulaExpression 文案）
 * 入参为人读 display 或已转 code 均可
 */
export function validateFormulaDesign(
  formula: string,
  mode: FormulaEditorMode = 'expression',
  options: FormulaValidateOptions = {},
): FormulaValidateResult {
  const expr = String(formula ?? '').trim()
  if (!expr) return { ok: true }

  let depth = 0
  for (const ch of expr) {
    if (ch === '(') depth++
    if (ch === ')') depth--
    if (depth < 0) {
      return { ok: false, message: '校验信息：括号不匹配' }
    }
  }
  if (depth !== 0) {
    return { ok: false, message: '校验信息：括号不匹配' }
  }

  const known = new Set(FORMULA_FUNCTIONS.map((f) => f.name.toUpperCase()))
  const callRe = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g
  let m: RegExpExecArray | null
  while ((m = callRe.exec(expr))) {
    const name = m[1].toUpperCase()
    if (!known.has(name) && !['AND', 'OR'].includes(name)) continue
    const openIdx = m.index + m[0].length - 1
    const closeIdx = findMatchingParen(expr, openIdx)
    if (closeIdx < 0) {
      return { ok: false, message: `校验信息：${name}函数括号不匹配` }
    }
    const inside = expr.slice(openIdx + 1, closeIdx)
    const arity = FN_ARITY[name]
    if (!arity) continue
    const n = countTopLevelArgs(inside)
    if (n < arity.min || n > arity.max) {
      if (name === 'IF') {
        return { ok: false, message: '校验信息：IF函数必须是三个参数' }
      }
      if (arity.min === arity.max) {
        return {
          ok: false,
          message: `校验信息：${name}函数必须是${arity.min}个参数`,
        }
      }
      return {
        ok: false,
        message: `校验信息：${name}函数参数个数不正确`,
      }
    }
  }

  const { tokens, error: lexErr } = lexFormulaTokens(expr, options.catalog)
  if (lexErr) return { ok: false, message: lexErr }

  const missingOp = checkMissingOperators(tokens)
  if (missingOp) return { ok: false, message: missingOp }

  const typeCheck = checkOperatorParamTypes(tokens)
  if (typeCheck.error) {
    return {
      ok: false,
      message: typeCheck.error,
      resultType: typeCheck.paramType
        ? paramTypeToResultType(typeCheck.paramType)
        : undefined,
    }
  }

  const resultType = inferFromTokens(tokens)

  /**
   * 目标 resultType 校验：
   * - expression（计算公式）才比对控件期望类型（氚云 compiler.validate 第 6 参）
   * - condition（隐藏条件）不对结果类型做硬限制：氚云确认走
   *   `validateFormulaExpression({ type: SchemaDisplay })`，允许非 bool；
   *   运行时再按真值转布尔（见 `evaluateConditionFormula` 的 `!!`）
   */
  const target = normalizeTargetResultType(options.targetResultType)
  if (target && mode === 'expression') {
    /* 日期目标：文本字面量但格式不对 → 按类型不匹配拦下 */
    if (target === 'date' && resultType === 'text') {
      return {
        ok: false,
        message: `校验信息：公式结果要求返回数据类型为${formulaResultTypeLabel(target)}，结果返回${formulaResultTypeLabel(resultType)}`,
        resultType,
      }
    }
    if (target !== resultType) {
      return {
        ok: false,
        message: `校验信息：公式结果要求返回数据类型为${formulaResultTypeLabel(target)}，结果返回${formulaResultTypeLabel(resultType)}`,
        resultType,
      }
    }
  }

  return { ok: true, resultType }
}

function fieldMaps(catalog: FormulaCatalog) {
  const codeToLabel = new Map<string, string>()
  const labelToCode = new Map<string, string>()
  for (const f of catalog.all || []) {
    codeToLabel.set(f.code, f.label)
    labelToCode.set(f.label, f.code)
  }
  return { codeToLabel, labelToCode }
}

/** 存盘公式（编码）→ 界面人读（中文 label） */
export function formulaToDisplay(
  formula: string,
  catalog: FormulaCatalog,
): string {
  if (!formula) return ''
  const { codeToLabel } = fieldMaps(catalog)
  return String(formula).replace(/\{([^{}]+)\}/g, (_, raw: string) => {
    const key = raw.replace(/\u00a0/g, ' ').trim()
    const label = codeToLabel.get(key)
    return `{${label || key}}`
  })
}

/** 人读公式 → 存盘编码 */
export function displayToFormula(
  display: string,
  catalog: FormulaCatalog,
): string {
  if (!display) return ''
  const { labelToCode } = fieldMaps(catalog)
  return String(display).replace(/\{([^{}]+)\}/g, (_, raw: string) => {
    const key = raw.replace(/\u00a0/g, ' ').trim()
    const code = labelToCode.get(key)
    return `{${code || key}}`
  })
}

export function insertToken(
  text: string,
  token: string,
  cursor = text.length,
): { text: string; cursor: number } {
  const before = text.slice(0, cursor)
  const after = text.slice(cursor)
  return {
    text: `${before}${token}${after}`,
    cursor: before.length + token.length,
  }
}

/** 公式编辑器模式：对齐氚云两套弹层 */
export type FormulaEditorMode = 'condition' | 'expression'

export function formulaEditorCopy(mode: FormulaEditorMode): {
  title: string
  lead: string
  placeholder: string
  tipScenario: string
} {
  if (mode === 'condition') {
    return {
      title: '隐藏条件',
      lead: '当满足以下条件时此控件隐藏',
      placeholder: '例：报销金额>10000',
      tipScenario:
        '报销金额控件输入的值大于10000时，需要隐藏当前控件，则可将隐藏条件设置为：报销金额>10000',
    }
  }
  return {
    title: '计算公式',
    lead: '的值=',
    placeholder: '例: 数量*单价',
    tipScenario:
      '根据输入的数量和单价，自动计算出金额，则可将计算公式设置为：数量*单价',
  }
}
