<script setup>
import { computed, inject, ref, watch } from 'vue'
import { registryKey } from '@forge/designer-core'
import '@/designer/inspectorForm.css'
import { flowKey } from '../flowContext'
import { NODE_MENU, nodeLabel } from '../flowModel'

const flow = inject(flowKey)
const registry = inject(registryKey, null)
const pane = ref('basic')

const node = computed(() => flow.selected)
const type = computed(() => node.value?.nodeType || '')
const isStart = computed(() => type.value === 'start')
const isEnd = computed(() => type.value === 'end')
const isJoin = computed(() => type.value === 'join')

const plugin = computed(() => registry?.getNode?.(type.value))

const inspectorBlocks = computed(() => {
  const blocks = plugin.value?.inspectors || []
  return blocks.filter((block) => {
    if (typeof block.when === 'function')
      return block.when({ node: node.value, flow })
    return true
  })
})

const showSubtabs = computed(() => inspectorBlocks.value.length > 1)

const activeBlock = computed(() =>
  inspectorBlocks.value.find(b => b.id === pane.value) || inspectorBlocks.value[0],
)

watch(() => flow.state.selectedId, () => {
  pane.value = inspectorBlocks.value[0]?.id || 'basic'
})

watch(inspectorBlocks, (blocks) => {
  if (!blocks.some(b => b.id === pane.value))
    pane.value = blocks[0]?.id || 'basic'
})

const publishable = computed(() => {
  if (!type.value || type.value === 'start' || type.value === 'end')
    return true
  if (plugin.value && plugin.value.publishable != null)
    return plugin.value.publishable !== false
  return NODE_MENU.find(item => item.type === type.value)?.publishable !== false
})

function onCode(value) {
  if (!node.value || !value || value === node.value.id)
    return
  if (flow.model.nodes.some(n => n.id === value))
    return
  flow.commitBefore()
  const old = node.value.id
  node.value.id = value
  for (const edge of flow.model.edges) {
    if (edge.source === old)
      edge.source = value
    if (edge.target === old)
      edge.target = value
  }
  flow.state.selectedId = value
  flow.state.selectedIds = flow.state.selectedIds.map(id => (id === old ? value : id))
}
</script>

<template>
  <div v-if="node" class="node-inspector inspector-skin">
    <n-form class="head" label-placement="top" size="small" @focusin="flow.commitBefore()">
      <n-form-item label="节点编码">
        <n-input
          :value="node.id"
          :disabled="isStart || isEnd"
          @update:value="onCode"
        />
      </n-form-item>
      <n-form-item label="节点名称">
        <n-input v-model:value="node.name" />
        <p v-if="isJoin" class="join-tip">
          需要多个节点均处理完后才进入下一节点的场景，可用汇合点来实现，先进入汇合点，再统一进入下一节点。
        </p>
      </n-form-item>
    </n-form>

    <div v-if="showSubtabs" class="inspector-skin__subtabs">
      <button
        v-for="block in inspectorBlocks"
        :key="block.id"
        type="button"
        :class="{ on: pane === block.id }"
        @click="pane = block.id"
      >
        {{ block.label }}
      </button>
    </div>

    <div class="body">
      <component :is="activeBlock.component" v-if="activeBlock" />

      <div class="footer">
        <n-tag size="small" :type="publishable ? 'success' : 'warning'" :bordered="false">
          {{ plugin?.label || nodeLabel(type) }} · {{ publishable ? '可发布' : '不可发布' }}
        </n-tag>
        <n-button
          v-if="!isStart && !isEnd"
          size="small"
          type="error"
          tertiary
          @click="flow.removeNode(node.id)"
        >
          删除节点
        </n-button>
      </div>
    </div>
  </div>
  <n-empty v-else description="请选择一个活动或线条" />
</template>

<style scoped>
.node-inspector {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}
.head {
  padding: 14px 16px 0;
}
.join-tip {
  margin: 6px 0 0;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.6;
}
.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 12px 16px 32px;
}
.footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
</style>
