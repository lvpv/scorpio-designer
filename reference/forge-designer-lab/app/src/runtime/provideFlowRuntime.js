import { markRaw } from 'vue'
import { flowRuntimeKey } from '@forge/designer-core'
import { dataSource } from '@/data'
import Icon from '@/ui/Icon.vue'
import OrgTree from '@/widgets/OrgTree.vue'
import { iconForNode } from '@/ui/icons'
import { NODE_MENU, participantLabel } from '@/flow/flowModel'

export function flowRuntimeValue() {
  return {
    Icon: markRaw(Icon),
    OrgTree: markRaw(OrgTree),
    iconForNode,
    participantLabel,
    dataSource,
    NODE_MENU,
  }
}

export { flowRuntimeKey }
