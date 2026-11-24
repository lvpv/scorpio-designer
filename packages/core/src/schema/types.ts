/**
 * form-schema v1 类型定义
 *
 * 约束：
 * - 必须是纯 JSON 可序列化数据（禁止函数 / RegExp 对象 / 组件引用）
 * - 设计器写出的 JSON ≡ 渲染器读入的 JSON ≡ 宿主落库的 JSON
 */

/** 当前契约大版本号；破坏性变更时递增 */
export const SCHEMA_VERSION = 1 as const

export type SchemaVersion = typeof SCHEMA_VERSION

/**
 * 官方内置控件 type（基础控件 − 人员/部门 + 布局）。
 * 宿主/插件仍可注册其它 type 字符串；这里仅作文档与类型提示。
 */
export type BuiltinFieldType =
  | 'input'
  | 'textarea'
  | 'number'
  | 'select'
  /** 日期（非区间）；props.picker ≡ EP type: date/datetime/month/year/week */
  | 'date'
  /** 日期范围；props.picker ≡ EP type: daterange/datetimerange/monthrange/yearrange */
  | 'dateRange'
  | 'switch'
  | 'radio'
  | 'checkbox'
  | 'fileUpload'
  | 'imageUpload'
  | 'address'
  | 'location'
  | 'color'
  | 'money'
  | 'dictSelect'
  | 'richText'
  /** 系统只读字段：createdAt / updatedAt / createdBy 等，值由宿主注入 */
  | 'system'
  /** 公式计算结果（只读） */
  | 'formula'
  /** 子表列汇总到主表（只读） */
  | 'summary'
  | 'groupTitle'
  | 'description'
  | 'column'
  | 'tabs'
  /** 子表：对象码为 D 族随机码；列用 F 码；列完整键 `{子表码}.F…` */
  | 'subTable'

export type FormLabelPosition = 'left' | 'right' | 'top'
export type FormSize = 'small' | 'medium' | 'large'

/** 表单级展示配置（与字段树分离，参考 FormMaking 的 config） */
export interface FormConfig {
  labelWidth?: number
  labelPosition?: FormLabelPosition
  size?: FormSize
  /** 画布纸面内边距（px） */
  padding?: number
  /** 字段行间距（px） */
  rowGap?: number
  /** 表单描述（对齐 lab 表单属性） */
  description?: string
}

/**
 * 字段树节点（含布局容器）。
 * code 生成后不可改；能改的只有 label。
 */
export interface FormFieldNode {
  /** 控件编码：`F` + 7 位数字，填报键 / 日后物理列名 */
  code: string
  /** 官方内置或插件注册的 type */
  type: string
  /** 唯一可改的显示名 */
  label?: string
  /** 控件私有属性；扩展字段放这里，不进核心 breaking 面 */
  props?: Record<string, unknown>
  /** 布局/容器子节点 */
  children?: FormFieldNode[]
  /**
   * 设计态放置信息（渲染器可忽略）：
   * - col：多列布局槽位下标
   * - tabKey：所属页签 key
   */
  layout?: {
    span?: number
    col?: number
    tabKey?: string
  }
  /** 设计时元数据；渲染器可忽略未知键 */
  meta?: Record<string, unknown>
}

/**
 * 一期简单条件表达式（C3）。
 * `field` = 被判断的控件 code；`value` = 比较字面量。
 * 字段对字段 / 公式见延期表，不在此扩展。
 */
export type SimpleExpr =
  | { operator: 'eq' | 'neq'; field: string; value: unknown }
  | { operator: 'empty'; field: string }

/**
 * 表级规则：
 * - visibility：when 为真则目标可见，否则隐藏
 * - linkage：when 为真时执行 show / hide / set
 */
export type FormRule =
  | { kind: 'visibility'; target: string; when: SimpleExpr }
  | {
      kind: 'linkage'
      when: SimpleExpr
      action: 'show' | 'hide' | 'set'
      target: string
      value?: unknown
    }

/** 一张表单的完整 schema 根对象 */
export interface FormSchema {
  schemaVersion: SchemaVersion
  /** 表单编码：随机不重复，创建后不可改（可作物理表名） */
  code: string
  title?: string
  /** 控件 F 码计数器；删除字段不回退，避免编码复用 */
  fieldSeq?: number
  config?: FormConfig
  /** 顶层字段树（含布局） */
  fields: FormFieldNode[]
  /** 表级显隐 / 简单联动 */
  rules?: FormRule[]
}
