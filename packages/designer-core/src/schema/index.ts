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
  configureCodes,
  createFormCode,
  isFieldCode,
  isFormCode,
  nextFieldCode,
  setFieldCodeAllocator,
  subTableColumnKey,
} from './codes'
export type {
  CodePolicy,
  FieldCodeAllocator,
  FieldCodeResult,
  FormCodeFactory,
} from './codes'

export { validateSchema } from './validate'
export type { SchemaIssue, ValidateSchemaResult } from './validate'

export { evalSimpleExpr, evaluateRules } from './evaluateRules'
export type { RuleEvalResult } from './evaluateRules'

export {
  compileRuleGraph,
  collectDirtyRuleIndexes,
  evaluateRulesIncremental,
  extractFormulaFieldRefs,
} from './ruleGraph'
export type { CompiledRuleGraph } from './ruleGraph'

export {
  aggregateColumn,
  evaluateFormula,
  evaluateConditionFormula,
  normalizeAggregateKind,
  toFiniteNumber,
} from './formula'
export type { AggregateKind, FormulaContext } from './formula'

export {
  SYSTEM_FORMULA_FIELDS,
  FORMULA_OPS,
  FORMULA_FUNCTIONS,
  FORMULA_FN_CATEGORIES,
  FORMULA_TOKEN_COLORS,
  buildFieldCatalog,
  formulaToDisplay,
  displayToFormula,
  insertToken,
  formulaFnInsertText,
  formulaEditorCopy,
  resolveFormulaTokenKind,
  matchFormulaHints,
  isInsideFormulaString,
  isFormulaHintTriggerPrefix,
  validateFormulaDesign,
  fieldTypeToFormulaResultType,
  fieldTypeToFormulaParamType,
  paramTypeToResultType,
  formulaResultTypeLabel,
  formulaParamTypeLabel,
} from './formulaCatalog'
export type {
  FormulaCatalog,
  FormulaFieldRef,
  FormulaFn,
  FormulaEditorMode,
  FormulaTokenKind,
  FormulaHintItem,
  FormulaHintOptions,
  FormulaValidateResult,
  FormulaValidateOptions,
  FormulaResultType,
  FormulaParamType,
} from './formulaCatalog'
