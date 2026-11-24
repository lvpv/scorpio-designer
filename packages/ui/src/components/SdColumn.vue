<script setup lang="ts">
/**
 * 多列布局（type: column）
 * 氚云：columns + ratio · 设计态空槽提示
 */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  gridTemplateFromRatio,
  normalizeColumnCount,
} from '../columnLayout'

const props = defineProps<SdFieldProps>()

const cols = computed(() => normalizeColumnCount(props.node.props?.columns))
const gridTemplate = computed(() =>
  gridTemplateFromRatio(props.node.props?.ratio, cols.value),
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
    :class="{ 'is-designing': designing }"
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
  gap: var(--sd-space-2);
  min-height: 0;
  padding: 0;
  border: 0;
  background: transparent;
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
