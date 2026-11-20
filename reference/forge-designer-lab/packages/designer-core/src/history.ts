/**
 * 通用历史栈（表单 / 流程共用）
 */

export interface HistoryStack<T> {
  readonly canUndo: boolean
  readonly canRedo: boolean
  push(snapshot: T): void
  undo(): T | undefined
  redo(): T | undefined
  clear(): void
}

export interface HistoryStackOptions {
  limit?: number
}

export function createHistoryStack<T>(options: HistoryStackOptions = {}): HistoryStack<T> {
  const limit = options.limit ?? 60
  const past: T[] = []
  const future: T[] = []

  return {
    get canUndo() {
      return past.length > 0
    },
    get canRedo() {
      return future.length > 0
    },
    push(snapshot: T) {
      past.push(snapshot)
      if (past.length > limit)
        past.shift()
      future.length = 0
    },
    undo() {
      const cur = past.pop()
      if (cur === undefined)
        return undefined
      future.push(cur)
      return past[past.length - 1]
    },
    redo() {
      const next = future.pop()
      if (next === undefined)
        return undefined
      past.push(next)
      return next
    },
    clear() {
      past.length = 0
      future.length = 0
    },
  }
}
