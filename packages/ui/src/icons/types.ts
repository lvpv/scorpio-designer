/** Lucide 风格图标节点（源码进仓，运行时零网络） */

export type IconPrimitiveAttrs = Record<string, string | number>

/** [tag, attrs] — 与 Lucide createElement 节点同构 */
export type IconNode = [tag: string, attrs: IconPrimitiveAttrs]

export type IconName = string
