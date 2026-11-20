<script setup lang="ts">
/**
 * 画布上的单个字段：选中框 + 插件 preview/component。
 * 布局容器额外作为拖放目标，可接收子字段。
 */
import { computed } from 'vue'
import type { FieldPlugin, FormFieldNode, PluginRegistry } from '@scorpio/core'
import { isContainerType } from '../composables/tree'

const props = defineProps<{
  node: FormFieldNode
  registry: PluginRegistry
  selectedCode: string | null
}>()

const emit = defineEmits<{
  select: [code: string]
  dropType: [payload: { type: string; containerCode: string }]
}>()

const plugin = computed<FieldPlugin | undefined>(() =>
  props.registry.get(props.node.type),
)

const Comp = computed(() => plugin.value?.preview ?? plugin.value?.component)

const selected = computed(() => props.selectedCode === props.node.code)
const container = computed(() => isContainerType(props.node.type))

function onDrop(e: DragEvent) {
  if (!container.value) return
  e.preventDefault()
  e.stopPropagation()
  const type = e.dataTransfer?.getData('application/x-scorpio-type')
  if (type) emit('dropType', { type, containerCode: props.node.code })
}

function onDragOver(e: DragEvent) {
  if (!container.value) return
  e.preventDefault()
  e.stopPropagation()
}
</script>

<template>
  <div
    class="sd-canvas-field"
    :class="{ 'is-selected': selected, 'is-container': container }"
    @click.stop="emit('select', node.code)"
    @dragover="onDragOver"
    @drop="onDrop"
  >
    <component
      :is="Comp"
      v-if="Comp"
      :node="node"
      :preview="true"
      :model-value="node.props?.defaultValue"
    >
      <CanvasField
        v-for="child in node.children || []"
        :key="child.code"
        :node="child"
        :registry="registry"
        :selected-code="selectedCode"
        @select="emit('select', $event)"
        @drop-type="emit('dropType', $event)"
      />
    </component>
    <div v-else class="sd-canvas-field__missing">未知类型：{{ node.type }}</div>
  </div>
</template>

<style scoped>
.sd-canvas-field {
  position: relative;
  margin-bottom: 8px;
  padding: 8px;
  border: 1px solid transparent;
  border-radius: 6px;
  cursor: pointer;
}
.sd-canvas-field.is-selected {
  border-color: var(--sd-color-primary, #0969da);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--sd-color-primary, #0969da) 25%, transparent);
}
.sd-canvas-field.is-container {
  min-height: 64px;
}
.sd-canvas-field__missing {
  color: var(--sd-color-danger, #cf222e);
  font-size: 12px;
}
</style>
