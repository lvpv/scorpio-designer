/**
 * 工作台左右面板拖宽（pointer capture + CSS 变量驱动）。
 */
import { onBeforeUnmount, ref, type Ref } from 'vue'
import {
  clampPanelWidth,
  readStoredWidth,
  writeStoredWidth,
} from './panelResize'

export type PanelSide = 'left' | 'right'

export interface UsePanelResizeOptions {
  side: PanelSide
  defaultWidth: number
  minWidth: number
  maxWidth: number
  canvasMin?: number
  storageKey: string
  /** 工作台根节点 */
  getBenchEl: () => HTMLElement | null
  /** 对侧当前占用宽（折叠时返回 0） */
  getOtherWidth: () => number
  collapsed: Ref<boolean>
}

export function usePanelResize(opts: UsePanelResizeOptions) {
  const canvasMin = opts.canvasMin ?? 360
  const width = ref(readStoredWidth(opts.storageKey, opts.defaultWidth))
  const resizing = ref(false)

  let moveHandler: ((e: PointerEvent) => void) | null = null
  let upHandler: ((e: PointerEvent) => void) | null = null
  let activeEl: HTMLElement | null = null

  function clamp(next: number): number {
    const bench = opts.getBenchEl()?.clientWidth ?? 1200
    return clampPanelWidth(next, {
      min: opts.minWidth,
      max: opts.maxWidth,
      bench,
      other: opts.getOtherWidth(),
      canvasMin,
    })
  }

  /** 启动时 / 窗口变化后，把已存宽度再 clamp 一次 */
  function reclamp() {
    width.value = clamp(width.value)
  }

  function persist() {
    writeStoredWidth(opts.storageKey, width.value)
  }

  function cleanup() {
    if (activeEl && moveHandler) activeEl.removeEventListener('pointermove', moveHandler)
    if (activeEl && upHandler) {
      activeEl.removeEventListener('pointerup', upHandler)
      activeEl.removeEventListener('pointercancel', upHandler)
    }
    moveHandler = null
    upHandler = null
    activeEl = null
    resizing.value = false
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  function onPointerDown(event: PointerEvent) {
    if (opts.collapsed.value) return
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()

    const el = event.currentTarget as HTMLElement
    cleanup()
    activeEl = el
    el.setPointerCapture(event.pointerId)

    const startX = event.clientX
    const startW = width.value
    resizing.value = true
    document.body.style.cursor = 'col-resize'
    document.body.style.userSelect = 'none'

    moveHandler = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      const raw = opts.side === 'left' ? startW + dx : startW - dx
      width.value = clamp(raw)
    }
    upHandler = (ev: PointerEvent) => {
      try {
        el.releasePointerCapture(ev.pointerId)
      } catch {
        /* already released */
      }
      persist()
      cleanup()
    }

    el.addEventListener('pointermove', moveHandler)
    el.addEventListener('pointerup', upHandler)
    el.addEventListener('pointercancel', upHandler)
  }

  onBeforeUnmount(cleanup)

  return {
    width,
    resizing,
    onPointerDown,
    reclamp,
    persist,
  }
}
