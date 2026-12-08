/**
 * 插件注册表
 *
 * - 按 type 存 FieldPlugin
 * - 组件用 markRaw，避免被做成深层响应式
 * - use() 支持链式批量注册（builtins → 官方默认扩展 → 宿主）
 */
import { markRaw } from 'vue'
import type { FieldPlugin } from './types'

export interface PluginRegistry {
  /** 注册或覆盖一个插件 */
  register(plugin: FieldPlugin): void
  /** 批量注册，返回自身便于链式调用 */
  use(plugins: FieldPlugin | FieldPlugin[]): PluginRegistry
  get(type: string): FieldPlugin | undefined
  has(type: string): boolean
  /** 当前全部插件（无序保证以 Map 插入序为准） */
  list(): FieldPlugin[]
  types(): string[]
}

/** 对组件字段 markRaw，防止 Vue 代理导致性能/告警问题 */
function normalize(plugin: FieldPlugin): FieldPlugin {
  return {
    ...plugin,
    component: markRaw(plugin.component),
    preview: plugin.preview ? markRaw(plugin.preview) : undefined,
    inspector: plugin.inspector ? markRaw(plugin.inspector) : undefined,
  }
}

/**
 * 创建空注册表；可传入 initial 作为首批插件。
 * 同 type：后注册覆盖先注册。
 */
export function createRegistry(initial: FieldPlugin[] = []): PluginRegistry {
  const map = new Map<string, FieldPlugin>()

  const api: PluginRegistry = {
    register(plugin) {
      if (!plugin?.type) {
        throw new Error('[scorpio/core] FieldPlugin.type is required')
      }
      if (!plugin.component) {
        throw new Error(`[scorpio/core] FieldPlugin.component is required for type "${plugin.type}"`)
      }
      map.set(plugin.type, normalize(plugin))
    },
    use(plugins) {
      const list = Array.isArray(plugins) ? plugins : [plugins]
      list.forEach((p) => api.register(p))
      return api
    },
    get(type) {
      return map.get(type)
    },
    has(type) {
      return map.has(type)
    },
    list() {
      return Array.from(map.values())
    },
    types() {
      return Array.from(map.keys())
    },
  }

  if (initial.length) api.use(initial)
  return api
}
