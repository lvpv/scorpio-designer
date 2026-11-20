<script setup>
import { computed, inject, ref } from 'vue'
import { flowKey } from '../flowContext'
import { NODE_MENU } from '../flowModel'

const props = defineProps({
  edgeId: { type: String, default: '' },
  trunk: { type: Boolean, default: false },
  joinId: { type: String, default: '' },
  grow: { type: Boolean, default: false },
})
const flow = inject(flowKey)
const open = ref(false)
const hot = ref(false)
const selected = computed(() => props.edgeId && flow.state.selectedEdgeId === props.edgeId)
const designing = computed(() => flow.state.mode !== 'preview')

function choose(type) {
  open.value = false
  if (props.trunk)
    flow.insertBeforeJoin(props.joinId, type)
  else
    flow.insertOnEdge(props.edgeId, type)
}

function onLine(event) {
  if (event.target.closest('button') || !props.edgeId)
    return
  flow.selectEdge(props.edgeId)
}
</script>

<template>
  <div
    class="stem"
    :class="{ hot, on: selected, grow }"
    @mouseenter="hot = true"
    @mouseleave="hot = false"
    @click="onLine"
  >
    <i />
    <n-popover v-if="designing" v-model:show="open" trigger="click" placement="right-start" :show-arrow="false" raw>
      <template #trigger>
        <button class="plus" type="button" aria-label="在这条连线上添加节点" @click.stop>+</button>
      </template>
      <div class="menu">
        <button v-for="item in NODE_MENU" :key="item.type" type="button" :disabled="!item.publishable" @click.stop="choose(item.type)">
          <span>{{ item.label }}</span>
          <em v-if="!item.publishable">不可发布</em>
        </button>
      </div>
    </n-popover>
  </div>
</template>

<style scoped>
.stem {
  position: relative;
  width: 32px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: none;
}
.stem.grow {
  flex: 1;
  height: auto;
  min-height: 56px;
}
.stem i {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: 1.5px;
  background: var(--wire);
  transform: translateX(-50%);
  transition: background 120ms var(--ease);
}
.stem.hot i,
.stem.on i {
  background: var(--accent);
}
.plus {
  position: relative;
  width: 22px;
  height: 22px;
  border: 1.5px solid var(--accent);
  border-radius: 50%;
  background: #fff;
  color: var(--accent);
  line-height: 1;
  cursor: pointer;
  opacity: 0.45;
  transition: opacity 120ms var(--ease), background 120ms var(--ease), color 120ms var(--ease);
}
.stem.hot .plus,
.stem.on .plus,
.plus:focus-visible {
  opacity: 1;
}
.plus:hover {
  background: var(--accent);
  color: #fff;
}
.menu {
  width: 196px;
  padding: 6px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--paper);
  box-shadow: 0 16px 40px rgba(28, 25, 23, 0.12);
}
.menu button {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  cursor: pointer;
}
.menu button:hover:not(:disabled) {
  background: var(--accent-soft);
}
.menu button:disabled {
  color: var(--muted);
  cursor: not-allowed;
}
.menu em {
  font-style: normal;
  font-size: 11px;
}
</style>
