/**
 * playground：把 flowModel 注入 @forge/flow-plugins 工厂
 */
import { createBuiltinNodePlugins as createFromPkg } from '@forge/flow-plugins'
import { createNode, NODE_MENU, nodeLabel } from '../flow/flowModel'

/**
 * @returns {import('@forge/designer-core').NodePlugin[]}
 */
export function createBuiltinNodePlugins() {
  return createFromPkg({ createNode, NODE_MENU, nodeLabel })
}
