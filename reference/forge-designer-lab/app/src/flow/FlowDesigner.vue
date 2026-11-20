<script setup>
import { computed, onMounted, onUnmounted, provide, reactive, ref, watch } from 'vue'
import AppShell from '@/ui/AppShell.vue'
import WorkBench from '@/ui/WorkBench.vue'
import SideTabs from '@/ui/SideTabs.vue'
import { registryKey, flowRuntimeKey } from '@forge/designer-core'
import { createDesignerRegistry } from '@/plugins'
import { flowRuntimeValue } from '@/runtime/provideFlowRuntime'
import { flowKey } from './flowContext'
import { useFlowCatalog } from './useFlowCatalog'
import { FlowCanvas, NodeCatalog } from '@forge/flow-plugins'
import NodeInspector from './inspector/NodeInspector.vue'
import EdgeInspector from './inspector/EdgeInspector.vue'
import FlowSettingsPanel from './inspector/FlowSettingsPanel.vue'
import { useFlowDesigner } from './useFlowDesigner'
import '@/designer/inspectorForm.css'

const props = defineProps({
  /** 宿主扩展节点插件（覆盖同 type 内置） */
  plugins: { type: Array, default: () => [] },
})

const emit = defineEmits(['save'])

const flow = reactive(useFlowDesigner())
const catalog = useFlowCatalog()
const registry = createDesignerRegistry({ nodes: props.plugins })
const jsonText = ref('')
const jsonError = ref('')
const copyHint = ref('')
// 氚云：进入时无选中，右栏默认「流程属性」
const rightTab = ref('flow')
provide(flowKey, flow)
provide(registryKey, registry)
provide(flowRuntimeKey, flowRuntimeValue())

const designing = computed(() => flow.state.mode === 'design')
const tabItems = computed(() => [
  { value: 'node', label: flow.state.selectedEdgeId ? '连接线' : '节点属性' },
  { value: 'flow', label: '流程属性' },
])

watch(
  () => [flow.state.selectedEdgeId, flow.state.selectedId, flow.state.selectedIds.length],
  ([edgeId, nodeId, count]) => {
    if (edgeId || nodeId || count)
      rightTab.value = 'node'
    else
      rightTab.value = 'flow'
  },
)

function onKeydown(event) {
  const typing = ['INPUT', 'TEXTAREA'].includes(event.target?.tagName)
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey)
      flow.redo()
    else
      flow.undo()
  }
  else if (!typing && (event.key === 'Backspace' || event.key === 'Delete')) {
    event.preventDefault()
    if (flow.state.selectedEdgeId)
      flow.removeEdge(flow.state.selectedEdgeId)
    else if ((flow.state.selectedIds?.length || 0) > 1)
      flow.removeSelectedNodes()
    else
      flow.removeNode(flow.state.selectedId)
  }
}

function openSchema() {
  jsonText.value = flow.getJson()
  jsonError.value = ''
  copyHint.value = ''
  flow.state.showJson = true
}

function onSave() {
  const schema = flow.getSchema()
  emit('save', schema)
  openSchema()
}

function applyJson() {
  try {
    flow.applyJson(jsonText.value)
    jsonError.value = ''
    flow.state.showJson = false
  }
  catch (err) {
    jsonError.value = err?.message || String(err)
  }
}

async function copySchema() {
  try {
    await navigator.clipboard.writeText(jsonText.value)
    copyHint.value = '已复制'
    window.setTimeout(() => { copyHint.value = '' }, 1500)
  }
  catch {
    copyHint.value = '复制失败，请手动全选'
  }
}

onMounted(() => {
  flow.users = catalog.users
  window.addEventListener('keydown', onKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

defineExpose({
  getSchema: () => flow.getSchema(),
  openSchema,
})
</script>

<template>
  <AppShell
    :title="flow.model.name"
    @update:title="value => { flow.commitBefore(); flow.model.name = value }"
    @undo="flow.undo()"
    @redo="flow.redo()"
    @save="onSave"
    @style="() => {}"
    @more="openSchema"
  >
    <template #toolbar>
      <button type="button" class="tool" :disabled="!flow.state.canUndo" @click="flow.undo()">撤销</button>
      <button type="button" class="tool" :disabled="!flow.state.canRedo" @click="flow.redo()">恢复</button>
      <span class="sep" />
      <button type="button" class="tool" :disabled="(flow.state.selectedIds?.length || 0) < 2" title="等大小" @click="flow.alignSelection('equalSize')">等大小</button>
      <button type="button" class="tool" :disabled="(flow.state.selectedIds?.length || 0) < 2" title="水平对齐" @click="flow.alignSelection('centerX')">水平对齐</button>
      <button type="button" class="tool" :disabled="(flow.state.selectedIds?.length || 0) < 2" title="垂直对齐" @click="flow.alignSelection('centerY')">垂直对齐</button>
      <button type="button" class="tool" :disabled="(flow.state.selectedIds?.length || 0) < 3" title="水平等距" @click="flow.alignSelection('distributeH')">水平等距</button>
      <button type="button" class="tool" :disabled="(flow.state.selectedIds?.length || 0) < 3" title="垂直等距" @click="flow.alignSelection('distributeV')">垂直等距</button>
      <span class="sep" />
      <button
        type="button"
        class="tool"
        :class="{ on: flow.state.mode === 'preview' }"
        title="预览：可回放节点与连线数据流"
        @click="flow.state.mode = flow.state.mode === 'preview' ? 'design' : 'preview'"
      >
        {{ flow.state.mode === 'preview' ? '设计' : '预览' }}
      </button>
      <button type="button" class="tool" @click="rightTab = 'flow'">流程属性</button>
      <span class="sep" />
      <button type="button" class="schema-btn" title="查看将发送给服务端的流程 Schema" @click="openSchema">
        获取 Schema
      </button>
    </template>

    <WorkBench :left="designing" :right="designing" :left-width="248" :right-width="320">
      <template #left>
        <NodeCatalog />
      </template>
      <FlowCanvas />
      <template #right>
        <SideTabs v-model="rightTab" :items="tabItems">
          <FlowSettingsPanel v-if="rightTab === 'flow'" />
          <EdgeInspector v-else-if="flow.state.selectedEdgeId" />
          <NodeInspector v-else-if="flow.state.selectedId" />
          <p v-else class="empty-right inspector-skin__hint">点击画布节点或连接线查看属性</p>
        </SideTabs>
      </template>
    </WorkBench>

    <n-modal v-model:show="flow.state.showJson" preset="card" title="流程 Schema（保存载荷）" style="width: min(720px, 92vw)">
      <p class="schema-tip">以下 JSON 即设计完成后保存时发给服务端的数据结构（getSchema）。可编辑后点「应用」写回画布。</p>
      <n-input v-model:value="jsonText" type="textarea" :rows="20" />
      <p v-if="jsonError" class="schema-error">{{ jsonError }}</p>
      <template #footer>
        <div class="schema-footer">
          <span v-if="copyHint" class="copy-hint">{{ copyHint }}</span>
          <n-button @click="flow.downloadJson()">下载</n-button>
          <n-button @click="copySchema">复制到剪贴板</n-button>
          <n-button type="primary" @click="applyJson">应用</n-button>
        </div>
      </template>
    </n-modal>
  </AppShell>
</template>

<style scoped>
.tool {
  height: 28px;
  padding: 0 8px;
  border: 0;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  transition: color 120ms var(--ease), background 120ms var(--ease);
}
.tool:hover:not(:disabled) {
  background: var(--bg-muted);
  color: var(--text);
}
.tool.on {
  color: var(--accent);
  background: var(--accent-soft);
}
.tool:disabled {
  opacity: 0.35;
}
.sep {
  width: 1px;
  height: 16px;
  background: var(--line);
  margin: 0 4px;
}
.schema-btn {
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text-secondary);
  font-size: 12px;
}
.schema-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}
.schema-tip {
  margin: 0 0 10px;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.schema-error {
  margin: 8px 0 0;
  color: #d03050;
  font-size: 12px;
}
.schema-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 8px;
}
.copy-hint {
  margin-right: auto;
  color: var(--accent);
  font-size: 12px;
}
.empty-right {
  margin: 0;
}
</style>
