<script setup>
import { computed, inject } from 'vue'
import { flowKey, flowRuntimeKey, registryKey } from '@forge/designer-core'

const flow = inject(flowKey)
const registry = inject(registryKey, null)
const flowRuntime = inject(flowRuntimeKey, {})
const Icon = computed(() => flowRuntime?.Icon)
const iconForNode = (type) => flowRuntime.iconForNode?.(type) || 'flow'
const NODE_MENU = computed(() => flowRuntime?.NODE_MENU || [])

/** 优先 Registry；无注入时回退 NODE_MENU */
const paletteNodes = computed(() => {
  const fromReg = registry?.listNodes?.() || []
  if (fromReg.length) {
    return fromReg
      .filter(p => p.paletteGroup !== 'tool' && p.type !== 'start' && p.type !== 'end')
      .map(p => ({
        type: p.type,
        label: p.label,
        publishable: p.publishable !== false,
        paletteGroup: p.paletteGroup || 'node',
      }))
  }
  return NODE_MENU.value.map(i => ({ ...i, paletteGroup: i.type === 'subProcess' ? 'subProcess' : 'node' }))
})

const nodeItems = computed(() => paletteNodes.value.filter(i => i.paletteGroup !== 'subProcess'))
const subItems = computed(() => paletteNodes.value.filter(i => i.paletteGroup === 'subProcess'))

function isPublishable(type) {
  return !!paletteNodes.value.find(item => item.type === type)?.publishable
}

function place(type) {
  if (!isPublishable(type))
    return
  if (flow.state.linkTool)
    flow.toggleLinkTool(false)
  const selected = flow.selected
  flow.placeNode(type, (selected?.x ?? 40) + 160, (selected?.y ?? 80) + 100, '')
}

function onDragStart(event, type) {
  if (!isPublishable(type))
    return
  event.dataTransfer?.setData('application/forge-node', type)
  event.dataTransfer.effectAllowed = 'move'
}

function toggleLineTool() {
  flow.toggleLinkTool()
}
</script>

<template>
  <aside class="catalog">
    <section>
      <h2>节点</h2>
      <div class="list">
        <button
          v-for="item in nodeItems"
          :key="item.type"
          type="button"
          :disabled="!item.publishable"
          :draggable="item.publishable"
          :title="item.publishable ? '拖到画布或点击放置' : '即将支持'"
          @dragstart="onDragStart($event, item.type)"
          @click="place(item.type)"
        >
          <span class="glyph" :class="item.type">
            <component :is="Icon" v-if="Icon" :name="iconForNode(item.type)" :size="14" />
          </span>
          <span class="label">{{ item.label }}</span>
        </button>
      </div>
    </section>

    <section>
      <h2>子流程</h2>
      <div class="list">
        <button
          v-for="item in subItems"
          :key="item.type"
          type="button"
          :disabled="!item.publishable"
          :draggable="item.publishable"
          :title="item.publishable ? '拖到画布或点击放置' : '即将支持'"
          @dragstart="onDragStart($event, item.type)"
          @click="place(item.type)"
        >
          <span class="glyph" :class="item.type">
            <component :is="Icon" v-if="Icon" :name="iconForNode(item.type)" :size="14" />
          </span>
          <span class="label">{{ item.label }}</span>
        </button>
      </div>
    </section>

    <section>
      <h2>连接线</h2>
      <div class="list">
        <button
          type="button"
          class="line-tool"
          :class="{ on: flow.state.linkTool }"
          title="进入连接线工具：从端口拖到目标端口"
          @click="toggleLineTool"
        >
          <span class="glyph line">
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 12 L6 12 L6 4 L14 4" fill="none" stroke="currentColor" stroke-width="1.5" />
              <path d="M12 2 L14 4 L12 6" fill="none" stroke="currentColor" stroke-width="1.5" />
            </svg>
          </span>
          <span class="label">连接线</span>
        </button>
      </div>
    </section>

    <p class="tip">
      拖节点到画布；连接线从端口拖出。空格平移，Ctrl+滚轮缩放。
    </p>
  </aside>
</template>

<style scoped>
.catalog {
  box-sizing: border-box;
  width: 100%;
  min-height: 100%;
  padding: 10px 12px 16px;
  overflow-x: hidden;
  background: var(--bg-chrome);
  -webkit-user-select: none;
  user-select: none;
}
section {
  margin-top: 10px;
}
section:first-child {
  margin-top: 0;
}
h2 {
  margin: 0 0 6px;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
button {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 40px;
  height: 40px;
  padding: 6px 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  text-align: left;
  cursor: grab;
  transition:
    border-color 120ms var(--ease),
    background 120ms var(--ease),
    color 120ms var(--ease);
}
button:hover:not(:disabled) {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}
button:hover:not(:disabled) .label {
  color: var(--accent);
}
button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
button:active:not(:disabled) {
  cursor: grabbing;
}
.line-tool {
  cursor: pointer;
}
.line-tool.on {
  border-color: var(--accent);
  background: var(--accent-soft);
}
.line-tool.on .label {
  color: var(--accent);
  font-weight: 500;
}
.glyph {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 4px;
  color: #fff;
  background: var(--accent);
}
.glyph.join {
  background: var(--warning);
}
.glyph.carbonCopy {
  background: #7c3aed;
}
.glyph.subProcess {
  background: #0ea5e9;
}
.glyph.line {
  color: var(--accent);
  background: var(--accent-soft);
}
.label {
  flex: 1;
  min-width: 0;
  color: var(--text);
  font-size: 13px;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tip {
  margin: 14px 0 0;
  padding: 8px 10px;
  border-radius: var(--radius-xs);
  background: var(--bg-muted);
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.55;
}
</style>
