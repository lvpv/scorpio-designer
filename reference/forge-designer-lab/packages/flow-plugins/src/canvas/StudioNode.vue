<script setup>
/**
 * 画布节点宿主：解析 NodePlugin.NodeView + 选中缩放手柄。
 */
import { computed, inject } from 'vue'
import { flowKey, registryKey } from '@forge/designer-core'
import { measureNodeSize } from '@forge/flow-geometry'
import BuiltinNodeView from '../views/BuiltinNodeView.vue'
import { nodeById } from '../flowHelpers.js'

const props = defineProps({
  id: { type: String, required: true },
  /** 悬停高亮（边框），与选中区分：悬停不显示 resize 角点 */
  hot: { type: Boolean, default: false },
})
const emit = defineEmits(['resize-start'])

const flow = inject(flowKey)
const registry = inject(registryKey, null)

const node = computed(() => nodeById(flow.model, props.id))

const selected = computed(() => {
  if (flow.state.selectedEdgeId)
    return false
  const ids = flow.state.selectedIds
  if (Array.isArray(ids) && ids.length)
    return ids.includes(props.id)
  return flow.state.selectedId === props.id
})

const previewing = computed(() => flow.state.mode === 'preview')

const plugin = computed(() => {
  const type = node.value?.nodeType
  return type ? registry?.getNode?.(type) : null
})

const NodeView = computed(() => plugin.value?.NodeView || BuiltinNodeView)

const size = computed(() => {
  const n = node.value
  if (!n)
    return { w: 120, h: 40 }
  // 与边几何 nodeRect 同源，避免「节点盒子」与「端口」宽高不一致导致连线悬空
  const ow = Number(n.width)
  const oh = Number(n.height)
  if (ow > 0 && oh > 0)
    return { w: ow, h: oh }
  if (typeof plugin.value?.measureSize === 'function') {
    const measured = plugin.value.measureSize(n)
    if (measured?.w && measured?.h)
      return measured
  }
  return measureNodeSize(n.name)
})

function onResizePointer(event, corner) {
  emit('resize-start', event, corner)
}
</script>

<template>
  <div
    v-if="node"
    class="studio-node"
  >
    <component
      :is="NodeView"
      :node="node"
      :hot="hot"
      :selected="selected"
      :width="size.w"
      :height="size.h"
    />
    <i
      v-if="selected && !previewing"
      class="handle tl"
      @pointerdown.stop="onResizePointer($event, 'tl')"
    />
    <i
      v-if="selected && !previewing"
      class="handle tr"
      @pointerdown.stop="onResizePointer($event, 'tr')"
    />
    <i
      v-if="selected && !previewing"
      class="handle bl"
      @pointerdown.stop="onResizePointer($event, 'bl')"
    />
    <i
      v-if="selected && !previewing"
      class="handle br"
      @pointerdown.stop="onResizePointer($event, 'br')"
    />
  </div>
</template>

<style scoped>
.studio-node {
  position: relative;
  box-sizing: border-box;
  display: block;
  width: 100%;
  height: 100%;
  max-width: 100%;
  max-height: 100%;
  overflow: visible;
}
.studio-node :deep(.node) {
  box-sizing: border-box;
  width: 100% !important;
  height: 100% !important;
  max-width: 100%;
  max-height: 100%;
}
.handle {
  position: absolute;
  width: 7px;
  height: 7px;
  border: 1px solid var(--accent);
  border-radius: 50%;
  background: #fff;
  pointer-events: auto;
  z-index: 2;
}
.handle.tl { left: -4px; top: -4px; cursor: nwse-resize; }
.handle.tr { right: -4px; top: -4px; cursor: nesw-resize; }
.handle.bl { left: -4px; bottom: -4px; cursor: nesw-resize; }
.handle.br { right: -4px; bottom: -4px; cursor: nwse-resize; }
</style>
