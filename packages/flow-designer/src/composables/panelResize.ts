/**
 * 左右面板拖拽调宽：clamp 范围 + 保证中间画布最小宽。
 */

export interface ClampPanelWidthOptions {
  min: number
  max: number
  bench: number
  other: number
  canvasMin: number
}

export function clampPanelWidth(next: number, opts: ClampPanelWidthOptions): number {
  const maxByBench = opts.bench - opts.other - opts.canvasMin
  const upper = Math.min(opts.max, Math.max(0, maxByBench))
  const lower = Math.min(opts.min, upper)
  return Math.round(Math.min(upper, Math.max(lower, next)))
}

export function readStoredWidth(key: string, fallback: number): number {
  try {
    const raw = localStorage.getItem(key)
    if (raw == null) return fallback
    const n = Number(raw)
    return Number.isFinite(n) ? n : fallback
  } catch {
    return fallback
  }
}

export function writeStoredWidth(key: string, width: number): void {
  try {
    localStorage.setItem(key, String(width))
  } catch {
    /* ignore */
  }
}
