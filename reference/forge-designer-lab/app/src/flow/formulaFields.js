/** 流程条件公式：字段目录 + 编码/中文互转（docs/12 §4.5） */

export const SYSTEM_FORMULA_FIELDS = [
  { code: 'Originator', label: '发起人' },
  { code: 'Name', label: '数据标题' },
  { code: 'CreatedBy', label: '创建人' },
  { code: 'OwnerId', label: '拥有者' },
  { code: 'OwnerDeptId', label: '所属部门' },
  { code: 'CreatedTime', label: '创建时间' },
  { code: 'ModifiedTime', label: '修改时间' },
]

export const FORMULA_OPS = ['+', '-', '*', '/', '>', '<', '==', '!=', '<=', '>=']

export const FORMULA_FUNCTIONS = [
  { name: 'IF', tip: 'IF(条件, 真值, 假值)' },
  { name: 'AND', tip: 'AND(条件1, 条件2)' },
  { name: 'OR', tip: 'OR(条件1, 条件2)' },
  { name: 'NOT', tip: 'NOT(条件)' },
  { name: 'ISNULL', tip: 'ISNULL(字段)' },
]

/**
 * @param {Array<{fieldCode?:string,code?:string,label?:string}>} formFields
 */
export function buildFieldCatalog(formFields = []) {
  const business = (formFields || []).map(f => ({
    code: f.fieldCode || f.code || f.value,
    label: f.label || f.fieldCode || f.code,
  })).filter(f => f.code)
  return {
    system: SYSTEM_FORMULA_FIELDS,
    business,
    all: [...SYSTEM_FORMULA_FIELDS, ...business],
  }
}

export function fieldMaps(catalog) {
  const codeToLabel = new Map()
  const labelToCode = new Map()
  for (const f of catalog.all || []) {
    codeToLabel.set(f.code, f.label)
    labelToCode.set(f.label, f.code)
  }
  return { codeToLabel, labelToCode }
}

/** 存盘公式（编码）→ 属性区人读（中文） */
export function formulaToDisplay(formula, catalog) {
  if (!formula)
    return ''
  const { codeToLabel } = fieldMaps(catalog)
  return String(formula).replace(/\{([^{}]+)\}/g, (_, raw) => {
    const key = raw.replace(/\u00a0/g, ' ').trim()
    const label = codeToLabel.get(key)
    return `{${label || key}}`
  })
}

/** 人读公式 → 存盘编码 */
export function displayToFormula(display, catalog) {
  if (!display)
    return ''
  const { labelToCode } = fieldMaps(catalog)
  return String(display).replace(/\{([^{}]+)\}/g, (_, raw) => {
    const key = raw.replace(/\u00a0/g, ' ').trim()
    const code = labelToCode.get(key)
    return `{${code || key}}`
  })
}

export function insertToken(text, token, cursor = text.length) {
  const before = text.slice(0, cursor)
  const after = text.slice(cursor)
  const next = `${before}${token}${after}`
  return { text: next, cursor: before.length + token.length }
}
