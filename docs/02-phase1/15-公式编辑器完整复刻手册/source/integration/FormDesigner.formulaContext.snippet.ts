/**
 * 设计器 / 渲染器提供公式上下文（复刻要点）
 *
 * 正式仓：
 * - FormDesigner.vue → fieldAdapters.getFormulaContext
 * - FormRenderer.vue → 同上
 * - CanvasField：defaultValueMode==='formula' 时禁止把控件 emit 写回 previewValues
 */

import type { FormulaContext } from '../core/index'
import { collectPreviewValues } from './previewValidate'

/** 从当前预览合并值构造上下文 */
export function makeGetFormulaContext(
  getMergedValues: () => Record<string, unknown>,
): () => FormulaContext {
  return () => {
    const values = getMergedValues()
    const subTables: Record<string, Record<string, unknown>[]> = {}
    for (const [k, v] of Object.entries(values)) {
      if (
        Array.isArray(v) &&
        v.every((row) => row && typeof row === 'object' && !Array.isArray(row))
      ) {
        subTables[k] = v as Record<string, unknown>[]
      }
    }
    return { values, subTables }
  }
}

/**
 * 设计器预览取值（务必用 collectPreviewValues，不要直接用 previewValues）
 */
export function getPreviewMergedValues(
  fields: Parameters<typeof collectPreviewValues>[0],
  previewValues: Record<string, unknown>,
) {
  return collectPreviewValues(fields, previewValues)
}

/**
 * CanvasField 写回守卫（伪代码，嵌入画布控件时）：
 *
 * function onUpdateModelValue(code, value, node) {
 *   if (String(node.props?.defaultValueMode ?? '') === 'formula') return
 *   if (node.type === 'formula' || node.type === 'summary') return
 *   previewValues[code] = value
 * }
 */
