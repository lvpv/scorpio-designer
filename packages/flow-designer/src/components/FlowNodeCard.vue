<script setup lang="ts">
/**
 * 节点画布外观 —— 直接对齐验证仓 BuiltinNodeView（样式/结构/图标一字不改）
 */
import { computed } from 'vue'
import type { FlowNode } from '@scorpio/flow-schema'
import { measureNodeSize } from '@scorpio/flow-geometry'
import { SdIcon, iconForNode } from '@scorpio/designer-ui'
import { displayOf } from '../catalog'

const props = defineProps<{
  node: FlowNode
  selected?: boolean
  hot?: boolean
  width?: number
  height?: number
  previewing?: boolean
  playStatus?: string
  dancing?: boolean
  dancerPhase?: string
}>()

const meta = computed(() => displayOf(props.node.type))
const framed = computed(
  () => Boolean(props.selected || props.hot) && !props.previewing,
)

const size = computed(() => {
  if (props.width && props.height && props.width > 0 && props.height > 0) {
    return { w: props.width, h: props.height }
  }
  return measureNodeSize(props.node.name, {
    width: props.node.width,
    height: props.node.height,
  })
})

const LABEL_LINE = 17
const multiline = computed(() => size.value.h >= 56)
const lineClamp = computed(() => {
  if (!multiline.value) return 1
  return Math.max(2, Math.floor((size.value.h - 10) / LABEL_LINE))
})

const iconName = computed(() => iconForNode(props.node.type))
const tone = computed(() => meta.value.tone)
</script>

<template>
  <article
    class="node"
    :class="[
      tone,
      {
        on: framed,
        [`play-${playStatus || 'idle'}`]: previewing,
      },
    ]"
    :style="{ width: `${size.w}px`, height: `${size.h}px` }"
  >
    <template v-if="previewing && (playStatus === 'working' || playStatus === 'finished')">
      <span class="stage" :class="playStatus" aria-hidden="true" />
      <span
        v-if="dancing"
        :key="`${node.id}-${dancerPhase || 'pulse'}`"
        class="dancer"
        :class="[playStatus, dancerPhase || 'pulse']"
        aria-hidden="true"
      />
    </template>
    <span class="logo" aria-hidden="true">
      <SdIcon :name="iconName" :size="14" />
    </span>
    <span
      class="label"
      :class="{ wrap: multiline }"
      :style="multiline ? { WebkitLineClamp: String(lineClamp) } : undefined"
      :title="node.name"
    >{{ node.name }}</span>
  </article>
</template>

<style scoped>
/* 以下 CSS 与 reference/.../BuiltinNodeView.vue 保持一致 */
.node {
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px 0 10px;
  border: 1px solid var(--sd-flow-node-border, var(--sd-color-border-strong, #c9cdd4));
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  box-shadow: 0 1px 2px rgba(31, 35, 41, 0.04);
  cursor: grab;
  transition: border-color 120ms ease, box-shadow 120ms ease;
}
.node:has(.label.wrap) {
  align-items: flex-start;
  padding-top: 8px;
  padding-bottom: 8px;
}
.node:has(.label.wrap) .logo {
  margin-top: 1px;
}
.node:active {
  cursor: grabbing;
}
.node.on {
  border-color: var(--sd-flow-node-selected, var(--sd-color-primary, #2d7bff));
  box-shadow: 0 1px 2px rgba(31, 35, 41, 0.04);
}
.logo {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  border-radius: 3px;
  color: #fff;
  background: #8f959e;
}
.start .logo { background: #34c759; }
.end .logo { background: #f54a45; }
.fill .logo,
.approver .logo { background: #2d7bff; }
.copy .logo { background: #7c3aed; }
.join .logo { background: #ff7d00; }
.sub .logo { background: #0ea5e9; }
.node.start,
.node.end {
  justify-content: center;
  padding: 0 12px;
}
.node.start .label,
.node.end .label {
  flex: 0 1 auto;
  text-align: center;
}
.label {
  min-width: 0;
  flex: 1;
  color: var(--sd-flow-node-fg, var(--sd-color-fg, rgb(48, 66, 101)));
  font-size: 14px;
  font-weight: 500;
  line-height: 1.2;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.label.wrap {
  white-space: normal;
  overflow-wrap: anywhere;
  word-break: break-word;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  text-overflow: ellipsis;
}
.stage,
.dancer {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;
}
.stage.finished {
  bottom: 0;
  background: rgba(107, 207, 154, 0.22);
}
.stage.working {
  bottom: 0;
  background: rgba(55, 171, 253, 0.16);
}
.dancer {
  height: 0;
  background: linear-gradient(
    180deg,
    rgba(55, 171, 253, 0.5) 0%,
    rgba(107, 207, 154, 0.35) 100%
  );
}
.dancer.pulse {
  animation: dancer-down 520ms cubic-bezier(0.22, 0.8, 0.28, 1) forwards;
}
@keyframes dancer-down {
  from { height: 0; opacity: 0.85; }
  to { height: 100%; opacity: 1; }
}
.logo,
.label {
  position: relative;
  z-index: 1;
}
.node.play-working {
  border-color: var(--sd-color-info, #37abfd);
  box-shadow: 0 0 0 2px var(--sd-color-info-soft, rgba(55, 171, 253, 0.18));
}
.node.play-finished {
  border-color: var(--sd-color-success, #6bcf9a);
  background: var(--sd-color-success-soft, #e9f8ef);
}
.node.play-pending {
  border-color: var(--sd-color-border-strong, #d0d3d6);
  background: var(--sd-color-surface, #f7f8fa);
  opacity: 0.88;
}
.node.play-pending .label {
  color: var(--sd-color-muted, #8f959e);
}
</style>
