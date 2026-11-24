<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue'
import { flowDesignerKey } from '../keys'
import TaskBasicPanel from './TaskBasicPanel.vue'
import TaskAdvancedPanel from './TaskAdvancedPanel.vue'
import MiscNodePanels from './MiscNodePanels.vue'

const ctx = inject(flowDesignerKey)!
const node = computed(() => ctx.selectedNode.value)
const isTask = computed(
  () =>
    node.value &&
    (node.value.type === 'fillSheet' ||
      node.value.type === 'approver' ||
      node.value.type === 'start'),
)
const tab = ref<'basic' | 'advanced'>('basic')

watch(
  () => node.value?.id,
  () => {
    tab.value = 'basic'
  },
)
</script>

<template>
  <div v-if="node" class="sd-flow-inspector">
    <template v-if="isTask && node.type !== 'start'">
      <div class="sd-flow__tabs" role="tablist">
        <button
          type="button"
          class="sd-flow__tab"
          :class="{ on: tab === 'basic' }"
          @click="tab = 'basic'"
        >
          基础
        </button>
        <button
          type="button"
          class="sd-flow__tab"
          :class="{ on: tab === 'advanced' }"
          @click="tab = 'advanced'"
        >
          高级
        </button>
      </div>
      <TaskBasicPanel
        v-if="tab === 'basic'"
        :mode="node.type === 'approver' ? 'approve' : 'task'"
      />
      <TaskAdvancedPanel v-else />
    </template>
    <MiscNodePanels v-else />
  </div>
</template>
