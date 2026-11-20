/**
 * schema 结构校验
 *
 * 只检查「能不能存、能不能被渲染器消费」的硬约束：
 * 版本号、表单 code、字段树、F 码格式、code 唯一性等。
 * 未知 plugin type 允许存在（扩展点），不做官方 type 白名单拦截。
 */
import { SCHEMA_VERSION, type FormFieldNode, type FormSchema } from './types'
import { isFieldCode, isFormCode } from './codes'

/** 单条校验问题 */
export interface SchemaIssue {
  /** 出错路径，如 fields[0].code */
  path: string
  message: string
}

export interface ValidateSchemaResult {
  /** 是否通过（无硬错误） */
  ok: boolean
  /** 全部问题列表；ok 为 true 时为空数组 */
  issues: SchemaIssue[]
}

/**
 * 深度遍历字段树，收集重复 code / 非法节点。
 *
 * @param nodes - 当前层字段数组；`undefined` 则直接返回
 * @param path - 用于 issues 的路径前缀，如 `fields` 或 `fields[0].children`
 * @param codes - 已出现过的控件 code 集合（跨整棵树去重）
 * @param issues - 问题收集数组（会被追加）
 */
function walk(
  nodes: FormFieldNode[] | undefined,
  path: string,
  codes: Set<string>,
  issues: SchemaIssue[],
): void {
  if (!nodes) return
  nodes.forEach((node, index) => {
    const p = `${path}[${index}]`
    if (!node || typeof node !== 'object') {
      issues.push({ path: p, message: 'node must be an object' })
      return
    }
    if (!node.code || typeof node.code !== 'string') {
      issues.push({ path: `${p}.code`, message: 'code is required' })
    } else if (!isFieldCode(node.code)) {
      issues.push({ path: `${p}.code`, message: 'code must match F + 7 digits' })
    } else if (codes.has(node.code)) {
      issues.push({ path: `${p}.code`, message: `duplicate code ${node.code}` })
    } else {
      codes.add(node.code)
    }
    if (!node.type || typeof node.type !== 'string') {
      issues.push({ path: `${p}.type`, message: 'type is required' })
    }
    if (node.children !== undefined && !Array.isArray(node.children)) {
      issues.push({ path: `${p}.children`, message: 'children must be an array' })
    } else {
      walk(node.children, `${p}.children`, codes, issues)
    }
  })
}

/**
 * 校验任意未知输入是否为合法 FormSchema v1。
 *
 * @param schema - 待校验对象（通常来自 JSON.parse / 宿主接口）
 * @returns `ok` 是否通过；`issues` 便于设计器/宿主展示
 */
export function validateSchema(schema: unknown): ValidateSchemaResult {
  const issues: SchemaIssue[] = []

  if (!schema || typeof schema !== 'object') {
    return { ok: false, issues: [{ path: '', message: 'schema must be an object' }] }
  }

  const s = schema as Partial<FormSchema>

  if (s.schemaVersion !== SCHEMA_VERSION) {
    issues.push({
      path: 'schemaVersion',
      message: `schemaVersion must be ${SCHEMA_VERSION}`,
    })
  }
  if (!isFormCode(s.code ?? '')) {
    issues.push({ path: 'code', message: 'form code is required' })
  }
  if (!Array.isArray(s.fields)) {
    issues.push({ path: 'fields', message: 'fields must be an array' })
  } else {
    walk(s.fields, 'fields', new Set(), issues)
  }
  if (s.fieldSeq !== undefined) {
    if (typeof s.fieldSeq !== 'number' || !Number.isInteger(s.fieldSeq) || s.fieldSeq < 0) {
      issues.push({ path: 'fieldSeq', message: 'fieldSeq must be a non-negative integer' })
    }
  }
  if (s.rules !== undefined && !Array.isArray(s.rules)) {
    issues.push({ path: 'rules', message: 'rules must be an array' })
  }

  return { ok: issues.length === 0, issues }
}
