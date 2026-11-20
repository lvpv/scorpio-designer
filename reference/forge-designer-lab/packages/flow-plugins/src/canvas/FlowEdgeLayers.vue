<script setup>
/**
 * 连线 SVG 层：layer=hit|paint
 * zoom 对内部 g 做 scale：矢量线保持清晰（避免整层 CSS scale 发虚）
 */
import { computed } from 'vue'

const props = defineProps({
  layer: { type: String, required: true }, // 'hit' | 'paint'
  edges: { type: Array, required: true },
  previewing: { type: Boolean, default: false },
  flowDot: { type: Object, default: null },
  edgePlayClass: { type: Function, required: true },
  zoom: { type: Number, default: 1 },
})

defineEmits(['wire-pointerdown', 'wire-click'])

const svgSize = computed(() => ({
  width: Math.ceil(3200 * props.zoom),
  height: Math.ceil(2400 * props.zoom),
}))

const scaleTransform = computed(() => `scale(${props.zoom})`)
</script>

<template>
  <svg
    v-if="layer === 'hit'"
    class="wires wires-back"
    :width="svgSize.width"
    :height="svgSize.height"
    aria-hidden="true"
  >
    <g :transform="scaleTransform">
      <g v-for="item in edges" :key="`hit-${item.edge.id}`">
        <path
          class="wire-hit"
          :d="item.d"
          @pointerdown="$emit('wire-pointerdown', $event, item.edge)"
          @click.stop="$emit('wire-click', item.edge.id)"
        />
      </g>
    </g>
  </svg>

  <svg
    v-else-if="layer === 'paint'"
    class="wires wires-paint"
    :width="svgSize.width"
    :height="svgSize.height"
    aria-hidden="true"
  >
    <g :transform="scaleTransform">
      <g v-for="item in edges" :key="`paint-${item.edge.id}`">
        <path
          class="wire"
          :class="{
            on: item.selected && !previewing,
            dashed: item.dashed,
            ...edgePlayClass(item.edge.id),
          }"
          :d="item.d"
        />
        <polygon
          v-if="item.arrow"
          class="arrow"
          :class="{
            on: item.selected && !previewing,
            ...edgePlayClass(item.edge.id),
          }"
          :points="item.arrow"
        />
      </g>
      <circle
        v-if="flowDot"
        class="wire-flow-dot"
        :cx="flowDot.x"
        :cy="flowDot.y"
        r="5"
        stroke="none"
      />
    </g>
  </svg>
</template>

<style scoped>
.wires {
  position: absolute;
  left: 0;
  top: 0;
  overflow: visible;
  pointer-events: none;
}
.wires-back { z-index: 2; }
.wires-paint {
  z-index: 6;
  pointer-events: none;
}
.wires-paint .wire,
.wires-paint .arrow {
  pointer-events: none;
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
  stroke-linecap: round;
  stroke-linejoin: round;
  pointer-events: none;
}
.wire.dashed { stroke-dasharray: 5, 3; }
.wire.on { stroke: #ff8a3d; stroke-width: 1.5; }
.wire.on.dashed { stroke-dasharray: 5, 3; }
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
}
.wire-flow-dot {
  fill: #7dcea0;
  pointer-events: none;
}
.arrow {
  fill: #2d7bff;
  pointer-events: none;
}
.arrow.on { fill: #ff8a3d; }
.arrow.flowed { fill: #6bcf9a; }
.arrow.flowing { fill: #9dadce; }
.arrow.pending { fill: #c9cdd4; }
</style>
