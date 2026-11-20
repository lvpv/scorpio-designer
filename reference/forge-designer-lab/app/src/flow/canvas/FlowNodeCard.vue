<script setup>
import { computed, inject } from 'vue'
import { flowKey } from '../flowContext'
import { nodeLabel } from '../flowModel'
import { nodeSummary } from '../summary'

const props = defineProps({
  node: { type: Object, required: true },
})
const flow = inject(flowKey)
const active = computed(() => !flow.state.selectedEdgeId && flow.state.selectedId === props.node.id)
const fresh = computed(() => flow.state.freshId === props.node.id)
const summary = computed(() => nodeSummary(props.node, flow.users || []))
const muted = computed(() => ['service', 'script', 'subProcess', 'callActivity'].includes(props.node.nodeType))
</script>

<template>
  <button class="card" :class="[node.nodeType, { on: active, fresh, muted }]" type="button" @click="flow.selectNode(node.id)">
    <span v-if="nodeLabel(node.nodeType) !== node.name">{{ nodeLabel(node.nodeType) }}</span>
    <strong>{{ node.name }}</strong>
    <em>{{ summary }}</em>
  </button>
</template>

<style scoped>
.card {
  position: relative;
  width: 280px;
  padding: 12px 14px 12px 16px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--paper);
  text-align: left;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(28, 25, 23, 0.04);
  transition: border-color 180ms var(--ease), transform 180ms var(--ease), box-shadow 180ms var(--ease);
}
.card::before {
  content: "";
  position: absolute;
  top: 10px;
  bottom: 10px;
  left: 0;
  width: 4px;
  border-radius: 4px;
  background: #a8a29e;
}
.approver::before { background: #0f766e; }
.carbonCopy::before { background: #0369a1; }
.condition::before,
.parallel::before,
.inclusive::before { background: #b45309; }
.card:hover { background: #fff; }
.card.on {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent), 0 12px 28px rgba(15, 118, 110, 0.12);
  transform: translateY(-2px);
}
.fresh { animation: rise 160ms var(--ease); }
.muted { opacity: 0.7; }
span {
  display: block;
  color: var(--muted);
  font-size: 12px;
}
strong {
  display: block;
  margin-top: 2px;
  color: var(--ink);
  font-size: 15px;
  font-weight: 560;
}
em {
  display: block;
  margin-top: 4px;
  color: var(--muted);
  font-size: 12px;
  font-style: normal;
}
@keyframes rise {
  from { opacity: 0; transform: translateY(6px) scale(0.96); }
  to { opacity: 1; transform: none; }
}
</style>
