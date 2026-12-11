/**
 * 字段插件（FieldPlugin）类型
 *
 * 扩展主轴：官方 6+2、后期默认业务插件、宿主自定义插件都走同一接口。
 * 同 type 后注册覆盖先注册，用来落实「默认提供、可覆盖」。
 */
import type { Component } from 'vue'
import type { FormFieldNode } from '../schema/types'

/** 小核 PropEditor 可识别的属性编辑项；复杂控件改用 inspector */
export type PropEditorKey =
  | 'label'
  | 'subtitle'
  | 'required'
  | 'placeholder'
  | 'options'
  | 'defaultValue'
  | 'visibility'
  | 'tooltip'
  | 'readonly'
  | 'disabled'
  | 'min'
  | 'max'
  | 'format'
  | 'maxlength'
  | 'minlength'
  | 'rows'
  | (string & {})

/** 货架展示信息；缺省则不出现在左侧货架（仍可用于覆盖已有 type） */
export interface FieldShelfMeta {
  menu: 'main' | 'layout' | (string & {})
  title: string
  icon?: string
  order?: number
}

export interface FieldPlugin {
  /** 与 FormFieldNode.type 对应的唯一键 */
  type: string
  shelf?: FieldShelfMeta
  /**
   * 表单内唯一（氚云系统控件：流水号 / 创建人等）。
   * 设计器货架禁用再次拖入；addField / clone 也会拦截。
   */
  singleton?: boolean
  /**
   * 拖入画布时的默认节点。
   * 不含 code：由设计器调用 nextFieldCode 注入。
   */
  createDefault: () => Omit<FormFieldNode, 'code'> & { type: string }
  /**
   * 运行态组件；设计画布默认也用它（外层选中框由 designer 包一层）。
   * 多数控件只需实现这一个组件。
   */
  component: Component
  /** 仅当设计态必须与运行态不同时再提供 */
  preview?: Component
  /** 覆盖整段属性面板 */
  inspector?: Component
  /**
   * 属性面板已上线项：出现在右侧则必须可用。
   * 复杂控件可改走 inspector。
   */
  propEditors?: PropEditorKey[]
  /**
   * 已预留、面板暂不展示的扩展位（半成品勿放 propEditors）。
   * 组件侧仍可读对应 props；后续能力齐了再挪回 propEditors。
   */
  propEditorsReserved?: PropEditorKey[]
  /** 可选字段级校验；返回错误文案，null 表示通过 */
  validate?: (
    value: unknown,
    node: FormFieldNode,
    values: Record<string, unknown>,
  ) => string | null
}
