<script setup lang="ts">
/**
 * 左侧货架 —— 严格对齐 lab NodeCatalog：HTML5 DnD + 点击放置
 */
import { SdIcon, iconForNode } from '@scorpio/designer-ui'
import { NODE_MENU } from '../tritium/defaults'

const props = defineProps<{
  linkTool: boolean
}>()

const emit = defineEmits<{
  place: [type: string]
  'toggle-link': []
}>()

const nodeItems = NODE_MENU.filter((i) => i.paletteGroup === 'node')
const subItems = NODE_MENU.filter((i) => i.paletteGroup === 'subProcess')

function onDragStart(e: DragEvent, type: string) {
  e.dataTransfer?.setData('application/scorpio-node', type)
  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'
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
          draggable="true"
          title="拖到画布或点击放置"
          @dragstart="onDragStart($event, item.type)"
          @click="emit('place', item.type)"
        >
          <span class="glyph" :class="item.type">
            <SdIcon :name="iconForNode(item.type)" :size="14" />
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
          draggable="true"
          title="拖到画布或点击放置"
          @dragstart="onDragStart($event, item.type)"
          @click="emit('place', item.type)"
        >
          <span class="glyph" :class="item.type">
            <SdIcon :name="iconForNode(item.type)" :size="14" />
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
          :class="{ on: props.linkTool }"
          title="进入连接线工具：从端口拖到目标端口"
          @click="emit('toggle-link')"
        >
          <span class="glyph line">
            <SdIcon name="gitBranch" :size="14" />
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
  min-width: 0;
  min-height: 100%;
  padding: 12px 12px 20px;
  overflow-x: hidden;
  background: var(--sd-color-panel, #fff);
  font-family: var(--sd-font-family, system-ui);
  user-select: none;
}
.catalog h2 {
  margin: 14px 0 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--sd-color-secondary, #646a73);
}
.catalog section:first-child h2 {
  margin-top: 0;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.list button {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  padding: 6px 8px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: var(--sd-radius-sm, 6px);
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f2329);
  text-align: left;
  cursor: grab;
  box-shadow: var(--sd-shadow-xs);
  transition:
    border-color 140ms var(--sd-ease, ease),
    box-shadow 140ms var(--sd-ease, ease),
    color 140ms var(--sd-ease, ease),
    background 140ms var(--sd-ease, ease);
}
.list button:hover {
  border-color: var(--sd-color-primary-soft-2, #dce6ff);
  color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary-soft, #eef3ff);
}
.list button.line-tool.on {
  border-color: var(--sd-color-primary, #3370ff);
  color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-primary-soft, #eef3ff);
}
.glyph {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 6px;
  background: var(--sd-color-primary-soft, #eef3ff);
  color: var(--sd-color-primary, #3370ff);
  flex: none;
}
.list button:hover .glyph {
  background: var(--sd-color-bg, #fff);
  box-shadow: inset 0 0 0 1px rgba(51, 112, 255, 0.12);
}
.label {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  font-weight: 500;
  line-height: 1.2;
}
.tip {
  margin-top: 16px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 11px;
  line-height: 1.5;
}
</style>
