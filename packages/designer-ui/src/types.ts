import type { FormFieldNode } from '@scorpio/designer-core'

/**
 * 官方控件统一入参。
 * - modelValue：填报值（设计预览可忽略）
 * - node：字段节点（label / props）
 * - preview：设计态只读展示
 */
export interface SdFieldProps {
  modelValue?: unknown
  node: FormFieldNode
  disabled?: boolean
  preview?: boolean
}

export type SelectOption = {
  label: string
  value: string | number | boolean
  /** 氚云彩色选项 */
  color?: string
}

export type UploadFileItem = {
  uid: string
  name: string
  size?: number
  url?: string
  /** MIME，用于文件类型图标 / 预览判定 */
  type?: string
  /** 附件描述（氚云铅笔编辑，非改文件名） */
  description?: string
  status?: 'ready' | 'uploading' | 'success' | 'error'
  /** 上传进度 0–100（status=uploading 时展示） */
  percent?: number
}

export type AddressValue = {
  region?: string[]
  detail?: string
}

export type LocationValue = {
  lng?: number
  lat?: number
  address?: string
}
