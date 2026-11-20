<script setup>
/**
 * 内置节点画布外观（原 StudioNode 视觉体）
 * 自定义 NodePlugin 可替换本组件。
 */
import { computed, inject, h } from 'vue'
import { flowKey, flowRuntimeKey } from '@forge/designer-core'
import { measureNodeSize } from '@forge/flow-geometry'

const props = defineProps({
  node: { type: Object, required: true },
  /** 悬停高亮 */
  hot: { type: Boolean, default: false },
  selected: { type: Boolean, default: false },
  /** 由 StudioNode 传入，与边几何同尺寸；缺省回退 measure */
  width: { type: Number, default: 0 },
  height: { type: Number, default: 0 },
})

const flow = inject(flowKey, null)
const runtime = inject(flowRuntimeKey, null)
const IconComp = computed(() => runtime?.Icon || {
  props: { name: String, size: { type: Number, default: 14 } },
  setup: () => () => h('span', { class: 'icon-fallback' }, '◆'),
})
function resolveIconName(type) {
  return runtime?.iconForNode?.(type) || type || 'node'
}

const framed = computed(() => props.selected || props.hot)
const size = computed(() => {
  if (props.width > 0 && props.height > 0)
    return { w: props.width, h: props.height }
  return measureNodeSize(props.node?.name, {
    width: props.node?.width,
    height: props.node?.height,
  })
})

/** 高于默认扁卡片时允许多行；行数按可用高度估算 */
const LABEL_LINE = 17
const multiline = computed(() => size.value.h >= 56)
const lineClamp = computed(() => {
  if (!multiline.value)
    return 1
  const padY = 10
  return Math.max(2, Math.floor((size.value.h - padY) / LABEL_LINE))
})

const tone = computed(() => {
  const type = props.node?.nodeType
  if (type === 'start') return 'start'
  if (type === 'end') return 'end'
  if (type === 'fillSheet') return 'fill'
  if (type === 'approver') return 'approver'
  if (type === 'carbonCopy') return 'copy'
  if (type === 'join') return 'join'
  if (type === 'subProcess') return 'sub'
  return 'plain'
})

const playStatus = computed(() => flow?.playback?.nodeStatus?.[props.node?.id] || 'idle')
const dancing = computed(() => flow?.playback?.dancingId === props.node?.id)
const dancerPhase = computed(() => (dancing.value ? (flow?.playback?.dancerPhase || 'pulse') : ''))
const previewing = computed(() => flow?.state?.mode === 'preview')
</script>

<template>
  <article
    class="node"
    :class="[tone, { on: framed && !previewing, [`play-${playStatus}`]: previewing }]"
    :style="{ width: `${size.w}px`, height: `${size.h}px` }"
  >
    <template v-if="previewing && (playStatus === 'working' || playStatus === 'finished')">
      <span class="stage" :class="playStatus" aria-hidden="true" />
      <span
        v-if="dancing"
        :key="`${node.id}-${dancerPhase}`"
        class="dancer"
        :class="[playStatus, dancerPhase]"
        aria-hidden="true"
      />
    </template>
    <span class="logo" aria-hidden="true">
      <component :is="IconComp" :name="resolveIconName(node.nodeType)" :size="14" />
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
.node {
  position: relative;
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px 0 10px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-sm);
  background: var(--bg-paper);
  box-shadow: 0 1px 2px rgba(31, 35, 41, 0.04);
  cursor: grab;
  transition: border-color 120ms var(--ease), box-shadow 120ms var(--ease);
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
  border-color: var(--accent);
  box-shadow: 0 1px 2px rgba(31, 35, 41, 0.04);
}
.logo {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  display: grid;
  place-items: center;
  border-radius: var(--radius-xs);
  color: #fff;
  background: var(--text-tertiary);
}
.start .logo { background: var(--success); }
.end .logo { background: var(--danger); }
.fill .logo,
.approver .logo { background: var(--accent); }
.copy .logo { background: #7c3aed; }
.join .logo { background: var(--warning); }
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
  color: rgb(48, 66, 101);
  /* 实际字号由 FlowCanvas --fd-zoom 覆盖，保证放大时重绘而非拉伸 */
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
  border-color: #37abfd;
  box-shadow: 0 0 0 2px rgba(55, 171, 253, 0.18);
}
.node.play-finished {
  border-color: #6bcf9a;
  background: #e9f8ef;
}
.node.play-pending {
  border-color: #d0d3d6;
  background: #f7f8fa;
  opacity: 0.88;
}
.node.play-pending .label {
  color: #8f959e;
}
</style>
