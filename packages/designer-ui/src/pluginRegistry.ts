/**
 * 运行态/子表单元格按 type 取插件：FormRenderer / FormDesigner provide 本 key。
 */
import type { InjectionKey, Ref } from 'vue'
import type { PluginRegistry } from '@scorpio/designer-core'

export type PluginRegistryRef = PluginRegistry | Ref<PluginRegistry | null | undefined>

export const pluginRegistryKey: InjectionKey<PluginRegistryRef> =
  Symbol('sdPluginRegistry')

export function resolvePluginRegistry(
  raw: PluginRegistryRef | null | undefined,
): PluginRegistry | null {
  if (!raw) return null
  if (typeof raw === 'object' && 'value' in raw) {
    return (raw as Ref<PluginRegistry | null | undefined>).value ?? null
  }
  return raw as PluginRegistry
}
