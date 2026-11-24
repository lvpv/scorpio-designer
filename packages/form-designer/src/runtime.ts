/**
 * 设计器运行时注入：布局槽 / 页签 / 画布共享同一套操作面（对标验证仓 designerKey）。
 */
import type { InjectionKey, Ref } from 'vue'
/* Ref 用于 previewErrors，保证 CanvasField 可追踪 */
import type { FormFieldNode, PluginRegistry } from '@scorpio/core'

export type DesignerRuntime = {
  selectedCode: Ref<string | null>
  registry: Ref<PluginRegistry>
  /** 预览态填报值（reactive，不写回 schema） */
  previewValues: Record<string, unknown>
  /** 预览校验错误 code → message（ref，保证字段红字可追踪） */
  previewErrors: Ref<Record<string, string>>
  select: (code: string | null) => void
  removeField: (code: string) => void
  duplicateField: (code: string) => void
  commitBefore: () => void
  createFieldNode: (type: string) => FormFieldNode
  discardField: (code: string) => void
  commitColumnSlots: (parentCode: string, slots: FormFieldNode[][]) => void
  commitSubTableColumns: (parentCode: string, columns: FormFieldNode[]) => void
  commitTabPaneChildren: (
    parentCode: string,
    tabKey: string,
    paneChildren: FormFieldNode[],
  ) => void
  swapAdjacentColumns: (parentCode: string, leftCol: number) => void
  setRootFields: (fields: FormFieldNode[]) => void
  /** 松手后：把已在根上的节点从容器 children 剔除 */
  stripRootCodesFromContainers: () => void
  setContainerChildren: (containerCode: string, children: FormFieldNode[]) => void
  patchNode: (code: string, patch: Partial<FormFieldNode>) => void
  setPreviewValue: (code: string, value: unknown) => void
  clearPreviewValues: () => void
  clearPreviewErrors: () => void
  /** 预览失焦：校验单个字段并写入 previewErrors */
  validatePreviewField: (code: string) => void
}

export const designerRuntimeKey: InjectionKey<DesignerRuntime> =
  Symbol('sdDesignerRuntime')
