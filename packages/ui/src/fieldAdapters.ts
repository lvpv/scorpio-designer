/**
 * 字段宿主适配器（扫码 / AI 语音 / 地图 / 上传 / 文件预览等）
 * 设计器与渲染器通过 provide(fieldAdaptersKey, adapters) 注入。
 */
import type { InjectionKey } from 'vue'
import type { SelectOption, UploadFileItem } from './types'

export type ScanResult = { text: string }

/** 附件预览结果：handled=宿主已处理；fallback=回退组件默认（下载） */
export type FilePreviewResult = 'handled' | 'fallback'

export type FieldAdapters = {
  /** 扫码：返回识别文本；未实现则返回 null */
  scan?: () => Promise<ScanResult | null>
  /** AI 语音录入：返回识别文本 */
  voiceInput?: () => Promise<string | null>
  /** 地图选点 */
  pickLocation?: () => Promise<{
    lng: number
    lat: number
    address?: string
  } | null>
  /** 自定义上传 */
  upload?: (file: File) => Promise<{
    uid: string
    name: string
    size?: number
    url?: string
    type?: string
  } | null>
  /**
   * 附件预览扩展位（后期对接在线预览 / Office / PDF 等）
   * - 返回 handled：宿主已打开预览
   * - 返回 fallback / 未实现：组件走下载另存为
   * 图片类由组件内置灯箱处理，不会走到此钩子。
   */
  previewFile?: (file: UploadFileItem) => Promise<FilePreviewResult | void>
  /**
   * 自定义禁用日期（对齐 EP disabled-date）
   * - 入参为 `yyyy-MM-dd`；返回 true 表示不可选
   * - 与 props.disablePast / disableFuture / disableWeekends / min / max 叠加
   * - 函数不可进 schema；周末请用属性「禁用周末」，复杂规则再 provide 本钩子
   */
  disabledDate?: (ymd: string) => boolean
  /**
   * 远程下拉选项（对齐 EP remote-method）
   * - Select props.remote=true 时按关键字查询
   * - 函数不可进 schema
   */
  remoteOptions?: (ctx: {
    fieldCode: string
    query: string
  }) => Promise<SelectOption[] | null>
  /** 字典下拉：按 dictType 拉选项 */
  listDictItems?: (dictType: string) => Promise<SelectOption[] | null>
  /** 系统字段只读值：createdAt / createdBy / … */
  getSystemValue?: (key: string) => unknown
  /**
   * 公式 / 汇总上下文（主表 values + 子表行）
   * 由设计器预览 / 渲染器 provide
   */
  getFormulaContext?: () => {
    values: Record<string, unknown>
    subTables?: Record<string, Record<string, unknown>[]>
  }
}

export const fieldAdaptersKey: InjectionKey<FieldAdapters> =
  Symbol('scorpio-field-adapters')

/** 无适配器时的明确提示（避免静默失败） */
export function missingAdapterHint(kind: keyof FieldAdapters): string {
  const map: Record<keyof FieldAdapters, string> = {
    scan: '未注入扫码适配器：请 provide(fieldAdaptersKey, { scan })',
    voiceInput: '未注入语音适配器：请 provide(fieldAdaptersKey, { voiceInput })',
    pickLocation: '未注入地图适配器：请 provide(fieldAdaptersKey, { pickLocation })',
    upload: '未注入上传适配器：将使用本地文件列表',
    previewFile: '未注入文件预览适配器：不可预览文件将触发下载',
    disabledDate: '未注入 disabledDate：日历仅受 min/max / disablePast/Future 约束',
    remoteOptions:
      '未注入 remoteOptions：远程下拉无数据，请 provide(fieldAdaptersKey, { remoteOptions })',
    listDictItems:
      '未注入 listDictItems：字典下拉无数据，请 provide(fieldAdaptersKey, { listDictItems })',
    getSystemValue:
      '未注入 getSystemValue：系统字段将显示占位，请 provide(fieldAdaptersKey, { getSystemValue })',
    getFormulaContext:
      '未注入 getFormulaContext：公式将显示占位，请 provide(fieldAdaptersKey, { getFormulaContext })',
  }
  return map[kind]
}
