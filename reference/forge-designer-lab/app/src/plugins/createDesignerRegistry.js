/**
 * 装配内置 FieldPlugin / NodePlugin，并合并宿主传入的扩展插件。
 */
import { createRegistry } from '@forge/designer-core'
import { createBuiltinFieldPlugins } from './builtinFieldPlugins'
import { createBuiltinNodePlugins } from './builtinNodePlugins'

/**
 * @param {{ fields?: import('@forge/designer-core').FieldPlugin[], nodes?: import('@forge/designer-core').NodePlugin[] }} [extra]
 */
export function createDesignerRegistry(extra = {}) {
  const registry = createRegistry()
  registry.useFields(createBuiltinFieldPlugins())
  registry.useNodes(createBuiltinNodePlugins())
  if (extra.fields?.length)
    registry.useFields(extra.fields)
  if (extra.nodes?.length)
    registry.useNodes(extra.nodes)
  return registry
}
