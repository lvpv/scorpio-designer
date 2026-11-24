/**
 * schema 子模块出口
 * 只放「可序列化契约」相关 API，保证无 Vue 依赖，便于单测与宿主存库。
 */
export { SCHEMA_VERSION } from './types'
export type {
  BuiltinFieldType,
  FormConfig,
  FormFieldNode,
  FormLabelPosition,
  FormRule,
  FormSchema,
  FormSize,
  SchemaVersion,
  SimpleExpr,
} from './types'

export {
  createFormCode,
  isFieldCode,
  isFormCode,
  nextFieldCode,
  subTableColumnKey,
} from './codes'

export { validateSchema } from './validate'
export type { SchemaIssue, ValidateSchemaResult } from './validate'

export { evalSimpleExpr, evaluateRules } from './evaluateRules'
export type { RuleEvalResult } from './evaluateRules'

export {
  aggregateColumn,
  evaluateFormula,
  normalizeAggregateKind,
  toFiniteNumber,
} from './formula'
export type { AggregateKind, FormulaContext } from './formula'
