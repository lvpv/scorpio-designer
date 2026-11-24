<script setup lang="ts">
/**
 * 流程实例查看：节点卡片 + 正交折线箭头，按 nodeStates / edgeStates 着色
 */
import { computed } from 'vue'
import type { FlowSchema } from '@scorpio/flow-schema'
import {
  arrowPolygon,
  edgeHasCondition,
  measureNodeSize,
  pointsToPath,
  resolveEdgePoints,
} from '@scorpio/flow-geometry'
import type { FlowEdgeState, FlowNodeState } from '../types'

const props = withDefaults(
  defineProps<{
    schema: FlowSchema
    nodeStates?: Record<string, FlowNodeState>
    edgeStates?: Record<string, FlowEdgeState>
  }>(),
  {
    nodeStates: () => ({}),
    edgeStates: () => ({}),
  },
)

const nodeMap = computed(() => {
  const m = new Map(props.schema.nodes.map((n) => [n.id, n]))
  return m
})

function sizeOf(id: string) {
  const n = nodeMap.value.get(id)
  if (!n) return { w: 122, h: 42 }
  return measureNodeSize(n.name, { width: n.width, height: n.height })
}

const edgeViews = computed(() => {
  return props.schema.edges
    .map((edge) => {
      const from = nodeMap.value.get(edge.source)
      const to = nodeMap.value.get(edge.target)
      if (!from || !to) return null
      const like = {
        ...edge,
        startDirection: edge.startDirection || edge.sourcePort || 'bottom',
        endDirection: edge.endDirection || edge.targetPort || 'top',
        conditionType: edge.props?.conditionType as string | undefined,
        formula: edge.props?.formula as string | undefined,
        isDefault: edge.props?.isDefault as boolean | undefined,
      }
      const points = resolveEdgePoints(like, from, to)
      return {
        edge,
        d: pointsToPath(points),
        arrow: arrowPolygon(points),
        dashed: edgeHasCondition(like),
        state: props.edgeStates[edge.id] || 'todo',
      }
    })
    .filter(Boolean)
})

function nodeClass(id: string) {
  return props.nodeStates[id] || 'todo'
}
</script>

<template>
  <div class="sd-flow-viewer">
    <svg class="sd-flow-viewer__edges" aria-hidden="true">
      <g v-for="item in edgeViews" :key="item!.edge.id">
        <path
          class="sd-flow-viewer__edge"
          :class="[`is-${item!.state}`, { dashed: item!.dashed }]"
          :d="item!.d"
        />
        <polygon
          v-if="item!.arrow"
          class="sd-flow-viewer__arrow"
          :class="`is-${item!.state}`"
          :points="item!.arrow"
        />
      </g>
    </svg>
    <div
      v-for="n in schema.nodes"
      :key="n.id"
      class="sd-flow-viewer__node"
      :class="`is-${nodeClass(n.id)}`"
      :style="{
        left: `${n.x}px`,
        top: `${n.y}px`,
        width: `${sizeOf(n.id).w}px`,
        height: `${sizeOf(n.id).h}px`,
      }"
    >
      <span class="logo" />
      <span class="label">{{ n.name }}</span>
    </div>
  </div>
</template>
