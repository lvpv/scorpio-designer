<script setup>
import { computed, inject } from 'vue'
import { flowKey } from '../flowContext'
import { edgeBetween, mergeTarget, outgoing, sequenceFrom, tailEdge } from '@forge/flow-plugins'
import { isGateway } from '../flowModel'
import { conditionLabel } from '../summary'
import FlowNodeCard from './FlowNodeCard.vue'
import FlowStem from './FlowStem.vue'

const props = defineProps({
  startId: { type: String, required: true },
  stopId: { type: String, default: '' },
})
const flow = inject(flowKey)
const items = computed(() => sequenceFrom(flow.model, props.startId, props.stopId))
const gateway = computed(() => {
  const last = items.value.at(-1)
  return last && isGateway(last.nodeType) ? last : null
})
const join = computed(() => gateway.value ? mergeTarget(flow.model, gateway.value.id) : '')
const branches = computed(() => gateway.value ? outgoing(flow.model, gateway.value.id) : [])

function link(from, to) {
  return edgeBetween(flow.model, from, to)?.id || ''
}

function columnTail(edge) {
  if (edge.target === join.value)
    return edge
  return tailEdge(flow.model, edge.target, join.value)
}
</script>

<template>
  <div class="sequence">
    <template v-for="(node, index) in items" :key="node.id">
      <FlowStem v-if="index > 0" :edge-id="link(items[index - 1].id, node.id)" />
      <button
        v-if="isGateway(node.nodeType)"
        class="gate"
        :class="{ on: !flow.state.selectedEdgeId && flow.state.selectedId === node.id }"
        type="button"
        @click="flow.selectNode(node.id)"
      >
        {{ node.name }}
      </button>
      <FlowNodeCard v-else :node="node" />
    </template>

    <div v-if="gateway" class="split">
      <button class="add-branch" type="button" @click="flow.addBranch(gateway.id)">添加条件</button>
      <div class="cols">
        <section v-for="edge in branches" :key="edge.id" class="col" :class="{ on: flow.state.selectedEdgeId === edge.id }">
          <i class="neck" />
          <button class="pill" type="button" @click="flow.selectEdge(edge.id)">
            {{ conditionLabel(edge) }}
          </button>
          <FlowSequence v-if="edge.target !== join" :start-id="edge.target" :stop-id="join" />
          <FlowStem v-if="columnTail(edge)" grow :edge-id="columnTail(edge).id" />
        </section>
      </div>
    </div>

    <FlowStem v-if="join && join !== stopId" trunk :join-id="join" />
    <FlowSequence v-if="join && join !== stopId" :start-id="join" />
  </div>
</template>

<style scoped>
.sequence {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.gate {
  min-width: 96px;
  padding: 4px 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: #b45309;
  font-size: 13px;
  font-weight: 560;
  cursor: pointer;
}
.gate.on { background: #ffedd5; }
.split { position: relative; margin-top: 8px; }
.add-branch {
  position: absolute;
  top: 0;
  left: 50%;
  z-index: 1;
  transform: translate(-50%, -50%);
  padding: 2px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--paper);
  color: var(--muted);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 120ms var(--ease), color 120ms var(--ease);
}
.add-branch:hover { border-color: var(--accent); color: var(--accent); }
.cols { display: flex; align-items: stretch; }
.col {
  position: relative;
  width: 312px;
  padding: 0 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.neck {
  width: 1.5px;
  height: 28px;
  background: var(--wire);
}
.col.on .neck { background: var(--accent); }
.col::before,
.col::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  height: 1.5px;
  background: var(--wire);
  transition: background 120ms var(--ease);
}
.col::before { top: 0; }
.col::after { bottom: 0; }
.col:first-child::before,
.col:first-child::after { left: 50%; }
.col:last-child::before,
.col:last-child::after { right: 50%; }
.col.on::before,
.col.on::after { background: var(--accent); }
.pill {
  position: relative;
  z-index: 1;
  max-width: 220px;
  padding: 4px 10px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--paper);
  color: var(--ink);
  font-size: 12px;
  cursor: pointer;
  transition: border-color 120ms var(--ease), box-shadow 120ms var(--ease);
}
.col.on .pill {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.pill:hover { border-color: var(--accent); }
</style>
