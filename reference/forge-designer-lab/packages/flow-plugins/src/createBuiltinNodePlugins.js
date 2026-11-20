/**
 * 内置流程节点 → NodePlugin（createNode / NODE_MENU 由宿主注入）
 */
import { markRaw } from 'vue'
import { measureNodeSize } from '@forge/flow-geometry'
import BuiltinNodeView from './views/BuiltinNodeView.vue'
import { createBuiltinNodeInspectors } from './createNodeInspectors.js'

const NodeView = markRaw(BuiltinNodeView)

/**
 * @param {{
 *   createNode: (type: string) => object,
 *   NODE_MENU: Array<{ type: string, label?: string, publishable?: boolean }>,
 *   nodeLabel: (type: string) => string,
 * }} deps
 * @returns {import('@forge/designer-core').NodePlugin[]}
 */
export function createBuiltinNodePlugins(deps) {
  const { createNode, NODE_MENU, nodeLabel } = deps
  const inspectors = createBuiltinNodeInspectors()
  const allTypes = [
    'start',
    'end',
    ...NODE_MENU.map(item => item.type),
  ]
  const menuIndex = new Map(NODE_MENU.map(item => [item.type, item]))

  return allTypes.map((type) => {
    const menu = menuIndex.get(type)
    const label = menu?.label || nodeLabel(type)
    return {
      type,
      label,
      icon: type,
      publishable: menu ? !!menu.publishable : true,
      paletteGroup: type === 'subProcess' ? 'subProcess' : 'node',
      createDefault: () => createNode(type),
      NodeView,
      inspectors: inspectors[type] || [],
      ports: {
        canBeSource: type !== 'end',
        canBeTarget: type !== 'start',
        defaultStartDirection: 'bottom',
        defaultEndDirection: 'top',
      },
      // 必须与 nodeRect / 边端口同源：已存 width/height 优先，否则按标题估算
      measureSize: (node) => measureNodeSize(node?.name || label, {
        width: node?.width,
        height: node?.height,
      }),
    }
  })
}
