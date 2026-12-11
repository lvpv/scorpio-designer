<script setup lang="ts">
/**
 * 多列布局（type: column）
 * 氚云：columns + ratio · 设计态空槽提示
 * 窄屏：强制单列堆叠
 */
import { computed, inject, ref } from 'vue'
import type { SdFieldProps } from '../types'
import {
  gridTemplateFromRatio,
  normalizeColumnCount,
} from '../columnLayout'
import { compactLayoutKey } from '../compactLayout'

const props = defineProps<SdFieldProps>()

const compactLayout = inject(compactLayoutKey, ref(false))
const cols = computed(() => normalizeColumnCount(props.node.props?.columns))
const gridTemplate = computed(() =>
  compactLayout.value
    ? '1fr'
    : gridTemplateFromRatio(props.node.props?.ratio, cols.value),
)

/** preview=true 表示设计画布预览壳；false 为运行态 */
const designing = computed(() => Boolean(props.preview))
const hasChildren = computed(
  () => (props.node.children?.length ?? 0) > 0,
)
</script>

<template>
  <div
    v-if="designing || hasChildren"
    class="sd-layout sd-column"
    :class="{ 'is-designing': designing, 'is-compact': compactLayout }"
  >
    <div
      class="sd-column__body"
      :style="{ gridTemplateColumns: gridTemplate }"
    >
      <slot />
      <div
        v-if="designing && !hasChildren"
        class="sd-column__placeholder"
      >
        从左侧拖拽来添加字段
      </div>
    </div>
  </div>
</template>

<style scoped>
.sd-column__body {
  display: grid;
  /* 同列字段高度不同时顶对齐（地址双行 vs 位置单行） */
  align-items: start;
  gap: var(--sd-space-2);
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
}
.sd-column.is-compact .sd-column__body {
  grid-template-columns: 1fr !important;
}
.sd-column.is-designing .sd-column__body {
  min-height: 56px;
  padding: var(--sd-space-2);
  border: 1px dashed var(--sd-color-border);
  border-radius: var(--sd-radius-xs);
  background: color-mix(in srgb, var(--sd-color-surface) 70%, #fff);
}
.sd-column__placeholder {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  color: var(--sd-color-muted);
  font-size: 12px;
}
</style>
