/**
 * 设计态画布悬停：只高亮「指针下最内层」字段。
 * 嵌套多列/页签时，父容器不要跟着亮（纯 CSS :hover 会冒泡到祖先）。
 */

const HOVER_CLASS = 'is-field-hover'

export function bindCanvasFieldHover(root: HTMLElement): () => void {
  let current: HTMLElement | null = null

  const clear = () => {
    if (!current) return
    current.classList.remove(HOVER_CLASS)
    current = null
  }

  const onMove = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) {
      clear()
      return
    }
    if (!root.contains(target)) {
      clear()
      return
    }
    const deepest = target.closest(
      '.sd-canvas-field.is-designing',
    ) as HTMLElement | null
    if (deepest === current) return
    clear()
    if (deepest) {
      deepest.classList.add(HOVER_CLASS)
      current = deepest
    }
  }

  const onLeave = (event: MouseEvent) => {
    const next = event.relatedTarget
    if (next instanceof Node && root.contains(next)) return
    clear()
  }

  root.addEventListener('mousemove', onMove, true)
  root.addEventListener('mouseleave', onLeave)
  return () => {
    root.removeEventListener('mousemove', onMove, true)
    root.removeEventListener('mouseleave', onLeave)
    clear()
  }
}
