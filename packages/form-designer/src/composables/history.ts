/**
 * Schema 快照历史：支持 undo / redo。
 * 存 JSON 深拷贝，避免引用污染。
 */
import type { FormSchema } from '@scorpio/designer-core'

export function createHistory(limit = 50) {
  const past: FormSchema[] = []
  const future: FormSchema[] = []

  function clone(s: FormSchema): FormSchema {
    return JSON.parse(JSON.stringify(s)) as FormSchema
  }

  return {
    /** 在变更前调用，压入当前快照 */
    push(current: FormSchema) {
      past.push(clone(current))
      if (past.length > limit) past.shift()
      future.length = 0
    },
    undo(current: FormSchema): FormSchema | null {
      const prev = past.pop()
      if (!prev) return null
      future.push(clone(current))
      return prev
    },
    redo(current: FormSchema): FormSchema | null {
      const next = future.pop()
      if (!next) return null
      past.push(clone(current))
      return next
    },
    get canUndo() {
      return past.length > 0
    },
    get canRedo() {
      return future.length > 0
    },
  }
}

export type SchemaHistory = ReturnType<typeof createHistory>
