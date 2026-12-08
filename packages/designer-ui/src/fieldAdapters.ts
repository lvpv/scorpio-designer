/**
 * 字段宿主适配器（扫码 / AI 语音 / 地图 / 上传 / 文件预览等）
 * 设计器与渲染器通过 provide(fieldAdaptersKey, adapters) 注入。
 */
import type { InjectionKey } from 'vue'
import type { OrgEntity } from './orgCatalog'
import type { SelectOption, UploadFileItem } from './types'

export type ScanResult = { text: string }

/** 附件预览结果：handled=宿主已处理；fallback=回退组件默认（下载） */
export type FilePreviewResult = 'handled' | 'fallback'

/** 上传进度（分片场景带 chunkIndex/chunkTotal） */
export type UploadProgressInfo = {
  percent: number
  loaded: number
  total: number
  chunkIndex?: number
  chunkTotal?: number
}

export type UploadAdapterContext = {
  onProgress?: (info: UploadProgressInfo) => void
  signal?: AbortSignal
  /** 建议分片大小（字节）；宿主可忽略 */
  chunkSize?: number
}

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
  /**
   * 自定义上传（支持分片进度）
   * - 单参 `(file)` 仍兼容
   * - 第二参 `ctx.onProgress` 用于分片/进度条；宿主可按 `chunkSize` 切片上传
   */
  upload?: (
    file: File,
    ctx?: UploadAdapterContext,
  ) => Promise<{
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
  /**
   * 系统字段只读值（宿主注入，不可由前端伪造业务身份/发号）
   * key：seqNo | createdBy | ownerDept | createdTime | modifiedTime
   * 兼容旧键：createdAt→createdTime，updatedAt→modifiedTime
   * 值可为 string，或 { id, name }（人员/部门芯片）
   */
  getSystemValue?: (key: string) => unknown
  /** 所属部门：运行态点选（氚云可改）；未注入则仅展示 */
  pickDept?: () => Promise<{ id?: string; name: string } | string | null>
  /** 人员目录（树或扁平；含 kind=user 节点） */
  listUsers?: () => Promise<OrgEntity[] | null>
  /** 部门目录（树；kind=dept，可嵌套） */
  listOrgs?: () => Promise<OrgEntity[] | null>
  /**
   * 当前登录用户上下文（默认值「当前用户 / 当前用户部门」）
   * 宿主注入；未注入则 currentUser/currentDept 模式显示空
   */
  getCurrentUserContext?: () => Promise<{
    userId: string
    userName: string
    orgId?: string
    orgName?: string
  } | null>
  /**
   * 公式 / 汇总上下文（主表 values + 子表行）
   * 由设计器预览 / 渲染器 provide
   */
  getFormulaContext?: () => {
    values: Record<string, unknown>
    subTables?: Record<string, Record<string, unknown>[]>
  }
  /**
   * 写回表单多字段（人员 fillMap / 关联回填）。
   * 设计器预览写入 previewValues；渲染器写入 values。
   */
  setFormValues?: (patch: Record<string, unknown>) => void
  /**
   * 当前表单字段树（fillMap 同类型校验用）
   */
  getFormFields?: () => import('@scorpio/designer-core').FormFieldNode[]
  /**
   * 关联表单选记录；返回 { id, label, ...attrs } 或 null
   */
  pickRelatedRecord?: (ctx: {
    fieldCode: string
    sourceKey?: string
  }) => Promise<Record<string, unknown> | null>
  /**
   * 按人员 id 补全档案（fillMap）；未注入则只用 OrgEntity.profile
   */
  resolveUserProfile?: (
    userId: string,
  ) => Promise<import('./orgCatalog').OrgUserProfile | null>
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
    pickDept:
      '未注入 pickDept：所属部门无法点选，请 provide(fieldAdaptersKey, { pickDept })',
    listUsers:
      '未注入 listUsers：人员选择器无数据，请 provide(fieldAdaptersKey, { listUsers })',
    listOrgs:
      '未注入 listOrgs：部门选择器无数据，请 provide(fieldAdaptersKey, { listOrgs })',
    getCurrentUserContext:
      '未注入 getCurrentUserContext：当前用户/部门默认值无法解析',
    getFormulaContext:
      '未注入 getFormulaContext：公式将显示占位，请 provide(fieldAdaptersKey, { getFormulaContext })',
    setFormValues:
      '未注入 setFormValues：无法回填其它字段，请 provide(fieldAdaptersKey, { setFormValues })',
    getFormFields:
      '未注入 getFormFields：fillMap 无法校验目标类型',
    pickRelatedRecord:
      '未注入 pickRelatedRecord：关联表单无法选记录，请 provide(fieldAdaptersKey, { pickRelatedRecord })',
    resolveUserProfile:
      '未注入 resolveUserProfile：将仅使用 OrgEntity.profile',
  }
  return map[kind]
}
