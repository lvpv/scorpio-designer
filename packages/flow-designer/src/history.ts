/** FlowSchema 快照历史 */
import type { FlowSchema } from '@scorpio/flow-schema'

export function createFlowHistory(limit = 80) {
  const past: FlowSchema[] = []
  const future: FlowSchema[] = []

  function clone(s: FlowSchema): FlowSchema {
    return JSON.parse(JSON.stringify(s)) as FlowSchema
  }

  return {
    push(current: FlowSchema) {
      past.push(clone(current))
      if (past.length > limit) past.shift()
      future.length = 0
    },
    undo(current: FlowSchema): FlowSchema | null {
      const prev = past.pop()
      if (!prev) return null
      future.push(clone(current))
      return prev
    },
    redo(current: FlowSchema): FlowSchema | null {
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
