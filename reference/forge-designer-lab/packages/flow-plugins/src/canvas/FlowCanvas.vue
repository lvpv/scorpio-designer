<script setup>
import { computed, inject, onBeforeUnmount, onMounted } from 'vue'
import { flowKey, flowRuntimeKey, registryKey } from '@forge/designer-core'
import { PORTS, nodeRect } from '@forge/flow-geometry'
import StudioNode from './StudioNode.vue'
import FlowEdgeLayers from './FlowEdgeLayers.vue'
import { useCanvasViewport } from './useCanvasViewport'
import { edgePlayClass as edgePlayClassOf } from './edgeHighlight'
import { useCanvasInteraction } from './useCanvasInteraction'
import PlaybackBarFallback from '../playback/PlaybackBar.vue'

const flow = inject(flowKey)
const registry = inject(registryKey, null)
const flowRuntime = inject(flowRuntimeKey, {})
const PlaybackBar = computed(() => flowRuntime?.PlaybackBar || PlaybackBarFallback)

const designing = computed(() => flow.state.mode !== 'preview')
const previewing = computed(() => flow.state.mode === 'preview')
const flowingEdgeId = computed(() => flow.playback?.flowingEdgeId || '')
const flowedEdgeIds = computed(() => flow.playback?.flowedEdgeIds || [])

const pendingEdgeIds = computed(() => {
  if (!previewing.value)
    return []
  const executed = new Set(flow.playback?.executedEdgeIds || [])
  return flow.model.edges
    .map(e => e.id)
    .filter(id => !executed.has(id))
})

function edgePlayClass(edgeId) {
  return edgePlayClassOf(edgeId, {
    previewing: previewing.value,
    flowingEdgeId: flowingEdgeId.value,
    flowedEdgeIds: flowedEdgeIds.value,
    pendingEdgeIds: pendingEdgeIds.value,
  })
}

const {
  board,
  view,
  spaceDown,
  panning,
  worldFromClient,
  worldStyle,
  zoomLabel,
  onWheel,
  startPan,
  endPan,
  resetView,
  zoomIn,
  zoomOut,
  onSpaceKeyDown,
  onSpaceKeyUp,
} = useCanvasViewport()

/** 与边几何同尺寸，再乘 zoom；全部取整像素，避免半像素发虚 */
function nodeWrapStyle(node) {
  const r = nodeRect(node)
  const z = view.zoom
  return {
    left: `${Math.round(r.x * z)}px`,
    top: `${Math.round(r.y * z)}px`,
    width: `${Math.round(r.w * z)}px`,
    height: `${Math.round(r.h * z)}px`,
  }
}

const svgWorldSize = computed(() => ({
  width: Math.ceil(3200 * view.zoom),
  height: Math.ceil(2400 * view.zoom),
}))

function onResetView(event) {
  event?.preventDefault?.()
  event?.stopPropagation?.()
  resetView(flow.model.nodes)
}

const {
  linkDraft,
  guides,
  endpointDrag,
  labelDrag,
  linkTool,
  boardClass,
  endpointDock,
  renderedEdges,
  labeledEdges,
  linkDock,
  draftPath,
  draftArrow,
  showPorts,
  isNodeRaised,
  nodeHot,
  onNodeEnter,
  onNodeLeave,
  onDrop,
  onPortPointer,
  onLinkDragMove,
  endLinkDrag,
  endResize,
  startDrag,
  endDrag,
  onWirePointerDown,
  onWireClick,
  onNodeResizeStart,
  onBoardPointerDown,
  endMarquee,
  marqueeStyle,
  startBend,
  endBend,
  startLabelDrag,
  endLabelDrag,
  startEndpointDrag,
  abortEndpointDrag,
  onPointerMove,
  onKeyDown,
  flowDot,
} = useCanvasInteraction({
  flow,
  registry,
  designing,
  previewing,
  worldFromClient,
  startPan,
  endPan,
  spaceDown,
  panning,
  board,
  view,
  onSpaceKeyDown,
})

onMounted(() => {
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onSpaceKeyUp)
})

onBeforeUnmount(() => {
  endDrag()
  endResize()
  endMarquee()
  endBend()
  abortEndpointDrag()
  endLabelDrag()
  endPan()
  window.removeEventListener('pointermove', onLinkDragMove)
  window.removeEventListener('pointerup', endLinkDrag)
  window.removeEventListener('keydown', onKeyDown)
  window.removeEventListener('keyup', onSpaceKeyUp)
})
</script>

<template>
  <div
    ref="board"
    class="board"
    :class="boardClass"
    @wheel.prevent="onWheel"
    @dragover.prevent
    @drop="onDrop"
    @pointerdown="onBoardPointerDown"
    @pointermove="onPointerMove"
    @contextmenu.prevent
  >
    <component :is="PlaybackBar" v-if="previewing" />
    <div class="world" :style="worldStyle">
      <!-- 命中层在节点下：点节点优先；空白处仍可选线 -->
      <FlowEdgeLayers
        layer="hit"
        :edges="renderedEdges"
        :previewing="previewing"
        :edge-play-class="edgePlayClass"
        :zoom="view.zoom"
        @wire-pointerdown="onWirePointerDown"
        @wire-click="onWireClick"
      />
      <div class="marquee" :style="marqueeStyle" />
      <div
        v-for="node in flow.model.nodes"
        :key="node.id"
        class="node-wrap"
        :class="{ raised: isNodeRaised(node) }"
        :style="nodeWrapStyle(node)"
        @pointerenter="onNodeEnter(node)"
        @pointerleave="onNodeLeave(node)"
        @pointerdown="startDrag($event, node)"
      >
        <StudioNode
          :id="node.id"
          :hot="nodeHot(node)"
          @resize-start="(e, corner) => onNodeResizeStart(e, node, corner)"
        />
        <button
          v-for="dir in PORTS"
          v-show="showPorts(node)"
          :key="dir"
          type="button"
          class="port"
          :class="[dir, {
            from: linkDraft.nodeId === node.id && linkDraft.direction === dir,
            to: (linkDock?.nodeId === node.id && linkDock?.direction === dir)
              || (endpointDock?.nodeId === node.id && endpointDock?.direction === dir),
          }]"
          :title="dir"
          @pointerdown.stop="onPortPointer($event, node, dir)"
        />
      </div>
      <!-- 线绘图层在节点上 -->
      <FlowEdgeLayers
        layer="paint"
        :edges="renderedEdges"
        :previewing="previewing"
        :flow-dot="flowDot"
        :edge-play-class="edgePlayClass"
        :zoom="view.zoom"
      />
      <!-- 拖线预览 / 辅助线 -->
      <svg
        class="wires wires-front"
        :width="svgWorldSize.width"
        :height="svgWorldSize.height"
        aria-hidden="true"
      >
        <g :transform="`scale(${view.zoom})`">
          <g v-if="draftPath">
            <path class="wire draft" :d="draftPath" />
            <polygon v-if="draftArrow" class="arrow draft" :points="draftArrow" />
          </g>
          <line
            v-for="(g, i) in guides"
            :key="`g-${i}`"
            class="assist"
            :x1="g.axis === 'v' ? g.at : 0"
            :y1="g.axis === 'v' ? 0 : g.at"
            :x2="g.axis === 'v' ? g.at : 3200"
            :y2="g.axis === 'v' ? 2400 : g.at"
          />
        </g>
      </svg>
      <!-- 连线名称 -->
      <div
        v-for="item in labeledEdges"
        :key="`label-${item.edge.id}`"
        class="line-label"
        :class="{
          on: item.selected || item.editing,
          moving: labelDrag.active && labelDrag.edgeId === item.edge.id,
        }"
        :style="{
          left: `${Math.round(item.labelAnchor.x * view.zoom)}px`,
          top: `${Math.round(item.labelAnchor.y * view.zoom)}px`,
          fontSize: `${Math.round(13 * view.zoom)}px`,
        }"
        @pointerdown.stop="startLabelDrag($event, item.edge.id, item.points)"
        @click.stop="flow.selectEdge(item.edge.id)"
      >
        {{ item.labelText }}
      </div>
      <!-- 选中连线手柄 -->
      <svg
        v-if="!labelDrag.active"
        class="wires wires-handles"
        :width="svgWorldSize.width"
        :height="svgWorldSize.height"
        aria-hidden="true"
      >
        <g :transform="`scale(${view.zoom})`">
          <g v-for="item in renderedEdges.filter(e => e.editing)" :key="`h-${item.edge.id}`">
            <circle
              v-if="item.points.length"
              class="bend endpoint"
              :cx="item.points[0].x"
              :cy="item.points[0].y"
              r="3.5"
              @pointerdown.stop="startEndpointDrag($event, item.edge.id, 'start')"
            />
            <circle
              v-if="item.points.length > 1"
              class="bend endpoint"
              :cx="item.points[item.points.length - 1].x"
              :cy="item.points[item.points.length - 1].y"
              r="3.5"
              @pointerdown.stop="startEndpointDrag($event, item.edge.id, 'end')"
            />
            <circle
              v-for="mid in item.mids.filter(m => m.draggable)"
              :key="`m-${item.edge.id}-${mid.index}`"
              class="bend mid"
              :class="mid.horizontal ? 'h' : 'v'"
              :cx="mid.x"
              :cy="mid.y"
              r="4"
              @pointerdown.stop="startBend($event, item.edge.id, mid.index, item.points)"
            />
          </g>
        </g>
      </svg>
    </div>
    <p v-if="flow.state.linkWarn" class="hint warn">{{ flow.state.linkWarn }}</p>
    <p v-else-if="endpointDrag.active" class="hint">拖到目标端口改附着 · 松手未落到端口则恢复 · Esc 取消</p>
    <p v-else-if="linkDraft.nodeId" class="hint">拖到目标节点端口松手完成连线 · Esc 取消</p>
    <p v-else-if="linkTool" class="hint">连接线工具：从端口按住拖出，松手落到目标端口</p>
    <p v-else-if="spaceDown" class="hint">按住空格拖动画布</p>
    <!-- 工具条放在 world 之后，避免被 3200×2400 SVG 叠层挡住点击 -->
    <div
      class="tools"
      role="toolbar"
      aria-label="画布缩放"
      @pointerdown.stop
      @mousedown.stop
    >
      <button type="button" title="放大" @click="zoomIn">+</button>
      <button type="button" title="缩小" @click="zoomOut">−</button>
      <span class="tools-zoom" :title="`当前缩放 ${zoomLabel}`">{{ zoomLabel }}</span>
      <span class="tools-sep" />
      <button
        type="button"
        class="tools-reset"
        title="复位：恢复 100% 并居中显示"
        @click="onResetView"
      >
        复位
      </button>
    </div>
  </div>
</template>

<style scoped>
.board {
  position: relative;
  overflow: hidden;
  width: 100%;
  height: 100%;
  min-height: 0;
  background-color: var(--bg-app);
  /* 极淡点阵，对比度极低，不抢戏 */
  background-image: radial-gradient(rgba(31, 35, 41, 0.06) 1px, transparent 1px);
  background-size: 16px 16px;
  user-select: none;
}
.board.linking { cursor: crosshair; }
.board.panning { cursor: grab; }
.board.panning:active { cursor: grabbing; }
.board.bend-ns,
.board.bend-ns * { cursor: ns-resize !important; }
.board.bend-ew,
.board.bend-ew * { cursor: ew-resize !important; }
.board.endpoint-drag,
.board.endpoint-drag * { cursor: grabbing !important; }
/* 拖线时线不抢事件，任意端口都可落到 */
.board.linking .wires .wire,
.board.linking .wires .wire-hit {
  pointer-events: none !important;
}
.world {
  position: absolute;
  inset: 0;
  transform-origin: 0 0;
  /* 节点字号/间距按真实像素随 --fd-zoom 变化；禁止 will-change 以免合成层发虚 */
  --fd-zoom: 1;
}
.world :deep(.node),
.world :deep(.label) {
  -webkit-font-smoothing: antialiased;
  text-rendering: geometricPrecision;
}
.wires {
  position: absolute;
  left: 0;
  top: 0;
  overflow: visible;
  pointer-events: none; /* 空白穿透；线/手柄单独开 pointer-events */
  shape-rendering: geometricPrecision;
}
/* 命中层在节点下 */
.wires-back {
  z-index: 2;
}
/* 绘线在节点上且不接收事件：穿过节点的线仍可见 */
.wires-paint {
  z-index: 6;
  pointer-events: none;
}
.wires-paint .wire,
.wires-paint .arrow {
  pointer-events: none;
}
/* 预览 / 辅助线 */
.wires-front {
  z-index: 10;
}
/* 选中连线手柄：高于文字，保证与文字重叠时可拖折段 */
.wires-handles {
  z-index: 13;
  pointer-events: none;
}
.wires-handles .bend {
  pointer-events: all;
}
/* 小号手型（16px SVG）；文字蓝与连线橙/蓝区分；hover 底更实 */
.line-label {
  position: absolute;
  z-index: 11;
  transform: translate(-50%, -50%);
  padding: 3px 8px;
  border-radius: 2px;
  background: transparent;
  color: #3b8fd9;
  font-size: 13px;
  line-height: 1.35;
  white-space: nowrap;
  user-select: none;
  pointer-events: auto;
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M7.2 1.6c.5 0 .9.4.9.9v3.2h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v2.5h.2V3.8c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V5.2c0-.5.4-.9.9-.9s.9.4.9.9v5.3c0 2.1-1.4 3.5-3.6 3.5H8.1C5.9 14 4.2 12.4 4.2 10V6.1c0-.5.4-.9.9-.9s.9.4.9.9v1.7h.2V2.5c0-.5.4-.9.9-.9z'/%3E%3C/svg%3E") 4 1, grab;
}
.line-label:hover {
  background: #dcebff;
}
.line-label.moving {
  z-index: 14;
  background: #d0e4ff;
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M5.2 7.2V4.1c0-.5.4-.9.9-.9s.9.4.9.9v2.4h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v3.3h.2V3.6c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V4.4c0-.5.4-.9.9-.9s.9.4.9.9v5.6c0 1.9-1.3 3.2-3.3 3.2H7.4C5.5 13.2 4 11.8 4 9.8V7.2c0-.5.4-.9.9-.9s.9.4.9.9v.9h.2V7.2z'/%3E%3C/svg%3E") 4 1, grabbing;
}
.line-label:active {
  cursor: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath fill='%231f2329' stroke='%23fff' stroke-width='1.2' d='M5.2 7.2V4.1c0-.5.4-.9.9-.9s.9.4.9.9v2.4h.2V3.2c0-.5.4-.9.9-.9s.9.4.9.9v3.3h.2V3.6c0-.5.4-.9.9-.9s.9.4.9.9v3.4h.1V4.4c0-.5.4-.9.9-.9s.9.4.9.9v5.6c0 1.9-1.3 3.2-3.3 3.2H7.4C5.5 13.2 4 11.8 4 9.8V7.2c0-.5.4-.9.9-.9s.9.4.9.9v.9h.2V7.2z'/%3E%3C/svg%3E") 4 1, grabbing;
}
.line-label.on {
  color: #3b8fd9;
}
.line-label.on:hover {
  background: #dcebff;
}
.line-label.on.moving {
  background: #d0e4ff;
}
.wire-hit {
  fill: none;
  stroke: transparent;
  stroke-width: 12;
  pointer-events: stroke;
  cursor: pointer;
}
.wire {
  fill: none;
  stroke: #2d7bff;
  stroke-width: 1;
  pointer-events: none;
}
/* 仅有条件/else 的边虚线；选中只变橙实线，不改 dash（氚云同构） */
.wire.dashed { stroke-dasharray: 5, 3; }
.wire.on { stroke: #ff8a3d; stroke-width: 1.5; }
.wire.on.dashed { stroke-dasharray: 5, 3; }
/* 已流转：淡绿；未流转：灰；流动中：X6 虚线+圆点 */
.wire.flowed {
  stroke: #6bcf9a;
  stroke-width: 1.5;
  opacity: 0.95;
}
.wire.pending {
  stroke: #c9cdd4;
  stroke-width: 1;
  opacity: 0.85;
}
.wire.flowing {
  stroke: #9dadce;
  stroke-width: 1.5;
  stroke-dasharray: 5;
  stroke-dashoffset: 0;
}
.wire.draft {
  stroke: #ff8a3d;
  stroke-width: 1.5;
  stroke-dasharray: none;
  pointer-events: none;
  opacity: 1;
}
.wire-flow-dot {
  fill: #7dcea0;
  pointer-events: none;
}
.arrow {
  fill: #2d7bff;
  pointer-events: none;
}
.arrow.on,
.arrow.draft { fill: #ff8a3d; }
.arrow.flowed { fill: #6bcf9a; }
.arrow.flowing { fill: #9dadce; }
.arrow.pending { fill: #c9cdd4; }
.bend {
  pointer-events: all;
}
.bend.endpoint {
  fill: #34c759;
  stroke: #fff;
  stroke-width: 1;
  cursor: grab; /* 小手：可拖到其它节点端口改附着 */
  pointer-events: all;
}
.bend.endpoint:active { cursor: grabbing; }
.bend.mid {
  fill: #fff;
  stroke: #34c759;
  stroke-width: 1;
}
/* 水平段上下拖；竖直段左右拖（双向箭头光标，线在箭头中心） */
.bend.mid.h { cursor: ns-resize; }
.bend.mid.v { cursor: ew-resize; }
.assist {
  stroke: #f00;
  stroke-width: 1;
  pointer-events: none;
}
.marquee {
  position: absolute;
  z-index: 3;
  border: 1px dashed var(--accent);
  background: rgba(45, 123, 255, 0.08);
  pointer-events: none;
}
.node-wrap {
  position: absolute;
  z-index: 4;
  box-sizing: border-box;
  cursor: grab;
}
.node-wrap :deep(.node) {
  gap: calc(8px * var(--fd-zoom));
  padding: 0 calc(12px * var(--fd-zoom)) 0 calc(10px * var(--fd-zoom));
  border-width: calc(1px * var(--fd-zoom));
  border-radius: calc(6px * var(--fd-zoom));
}
.node-wrap :deep(.logo) {
  flex-basis: calc(18px * var(--fd-zoom));
  width: calc(18px * var(--fd-zoom));
  height: calc(18px * var(--fd-zoom));
  border-radius: calc(3px * var(--fd-zoom));
}
.node-wrap :deep(.logo svg) {
  width: calc(14px * var(--fd-zoom));
  height: calc(14px * var(--fd-zoom));
}
.node-wrap :deep(.label) {
  font-size: calc(14px * var(--fd-zoom));
}
.node-wrap :deep(.handle) {
  width: calc(7px * var(--fd-zoom));
  height: calc(7px * var(--fd-zoom));
}
.node-wrap:active {
  cursor: grabbing;
}
/* 抬到 wires-front(10) 之上，保证四端口不被线命中层挡住 */
.node-wrap.raised {
  z-index: 12;
}
.port {
  position: absolute;
  z-index: 2;
  width: calc(8px * var(--fd-zoom));
  height: calc(8px * var(--fd-zoom));
  border: 1.5px solid #f54a45;
  border-radius: 99px;
  background: #fff;
  padding: 0;
  cursor: crosshair;
  pointer-events: auto;
}
.port.top { left: 50%; top: calc(-4px * var(--fd-zoom)); margin-left: calc(-4px * var(--fd-zoom)); }
.port.bottom { left: 50%; bottom: calc(-4px * var(--fd-zoom)); margin-left: calc(-4px * var(--fd-zoom)); }
.port.left { left: calc(-4px * var(--fd-zoom)); top: 50%; margin-top: calc(-4px * var(--fd-zoom)); }
.port.right { right: calc(-4px * var(--fd-zoom)); top: 50%; margin-top: calc(-4px * var(--fd-zoom)); }
.port.from {
  background: #2d7bff;
  border-color: #2d7bff;
  box-shadow: 0 0 0 3px rgba(45, 123, 255, 0.25);
}
.port.to {
  background: #34c759;
  border-color: #34c759;
  box-shadow: 0 0 0 4px rgba(52, 199, 89, 0.35);
  transform: scale(1.15);
}
.tools {
  position: absolute;
  z-index: 50;
  left: 12px;
  bottom: 12px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--bg-chrome);
  box-shadow: var(--shadow-paper);
  pointer-events: auto;
  isolation: isolate;
}
.tools button {
  min-width: 28px;
  height: 28px;
  padding: 0 6px;
  border: 0;
  border-radius: var(--radius-xs);
  background: transparent;
  color: var(--text-secondary);
  font-size: 14px;
  line-height: 1;
  cursor: pointer;
  transition: background 120ms var(--ease), color 120ms var(--ease);
}
.tools-zoom {
  min-width: 40px;
  padding: 0 4px;
  color: var(--text-tertiary);
  font-size: 11px;
  text-align: center;
  user-select: none;
  pointer-events: none;
}
.tools-reset {
  font-size: 12px !important;
  padding: 0 8px !important;
}
.tools button:hover {
  background: var(--accent-soft);
  color: var(--accent);
}
.tools-sep {
  width: 1px;
  height: 16px;
  margin: 0 2px;
  background: var(--line);
}
.hint {
  position: absolute;
  z-index: 5;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  margin: 0;
  padding: 7px 14px;
  border-radius: var(--radius-sm);
  background: rgba(31, 35, 41, 0.88);
  color: #fff;
  font-size: 12px;
  line-height: 1.4;
  white-space: nowrap;
  box-shadow: var(--shadow-pop);
  pointer-events: none;
}
.hint.warn {
  background: rgba(245, 74, 69, 0.94);
}
</style>
