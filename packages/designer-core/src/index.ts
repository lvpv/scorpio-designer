/**
 * @scorpio/designer-core —— 设计器最底层包入口
 *
 * 对外同时导出：
 * - schema：纯 JSON 契约、编码、校验、联动求值（不依赖 Vue）
 * - registry：字段插件注册表（peer 依赖 Vue，用于 markRaw）
 *
 * 也可按需子路径引入：
 *   import { ... } from '@scorpio/designer-core/schema'
 *   import { ... } from '@scorpio/designer-core/registry'
 */
export * from './schema'
export * from './registry'
