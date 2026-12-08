/**
 * 窄屏 / 手机画布：强制标签顶部、子表与多列改为一行一组件。
 * 设计器（设备=手机或画布实测宽度）与渲染器共用同一阈值与注入。
 */
import type { InjectionKey, Ref } from 'vue'

/** 画布/表单内容区宽度 ≤ 此值时进入紧凑布局（手机 375 必进；平板 720 不进） */
export const COMPACT_LAYOUT_MAX_WIDTH = 480

export const compactLayoutKey: InjectionKey<Ref<boolean>> = Symbol('sdCompactLayout')

export type LabelPosition = 'top' | 'left' | 'right'

/** 标签位 CSS 变量；forceTop 时忽略 left/right */
export function labelPositionVars(
  position: LabelPosition | undefined,
  options: {
    labelWidthPx?: number
    controlHeight: string
    forceTop?: boolean
  },
): Record<string, string> {
  const pos =
    options.forceTop || !position || position === 'top' ? 'top' : position
  const labelWidth = `${options.labelWidthPx ?? 100}px`
  const controlH = options.controlHeight
  const labelGap = 'var(--sd-label-control-gap, 4px)'

  if (pos === 'left') {
    return {
      '--sd-label-position': 'row',
      '--sd-label-align': 'center',
      '--sd-label-box-width': labelWidth,
      '--sd-label-text-align': 'right',
      '--sd-label-line-height': controlH,
      '--sd-label-pad': '0 12px 0 0',
    }
  }
  if (pos === 'right') {
    return {
      '--sd-label-position': 'row-reverse',
      '--sd-label-align': 'center',
      '--sd-label-box-width': labelWidth,
      '--sd-label-text-align': 'left',
      '--sd-label-line-height': controlH,
      '--sd-label-pad': '0 0 0 12px',
    }
  }
  return {
    '--sd-label-position': 'column',
    '--sd-label-align': 'stretch',
    '--sd-label-box-width': 'auto',
    '--sd-label-text-align': 'start',
    '--sd-label-line-height': '22px',
    '--sd-label-pad': `0 0 ${labelGap}`,
  }
}
