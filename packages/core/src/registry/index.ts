/**
 * registry 子模块出口
 * 负责字段插件的注册与按 type 查找；需要 Vue（markRaw）。
 */
export { createRegistry } from './createRegistry'
export type { PluginRegistry } from './createRegistry'
export type { FieldPlugin, FieldShelfMeta, PropEditorKey } from './types'
