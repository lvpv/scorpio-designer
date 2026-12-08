/**
 * 公式复刻包出口（自洽，无 @scorpio/*）
 */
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
  formulaEditorCopy,
  resolveFormulaTokenKind,
  matchFormulaHints,
  isInsideFormulaString,
  isFormulaHintTriggerPrefix,
  formulaFnInsertText,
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
