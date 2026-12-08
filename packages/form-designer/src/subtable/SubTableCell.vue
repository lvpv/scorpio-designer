<script setup lang="ts">
/**
 * 子表运行态单元格 / 抽屉字段编辑器
 * 一律走 Registry 封装组件（SdDate / SdInput / SdSelect …）
 * 设计态仍用 GridCellPreview 壳；格子内隐藏 SdFieldLabel
 */
import { computed, inject } from 'vue'
import type { FormFieldNode } from '@scorpio/designer-core'
import { designerRuntimeKey } from '../runtime'
import './subTableControl.css'

const props = withDefaults(
  defineProps<{
    node: FormFieldNode
    modelValue?: unknown
    compact?: boolean
  }>(),
  { compact: true },
)

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const runtime = inject(designerRuntimeKey, null)

const Comp = computed(() => {
  const type = props.node?.type
  if (!type || !runtime) return null
  return runtime.registry.value.get(type)?.component ?? null
})

function onUpdate(value: unknown) {
  emit('update:modelValue', value)
}
</script>

<template>
  <div class="st-cell st-ctrl-scope" :class="{ compact }">
    <component
      :is="Comp"
      v-if="Comp"
      :node="node"
      :model-value="modelValue"
      :preview="false"
      @update:model-value="onUpdate"
    />
    <span v-else class="st-cell__missing">未知类型：{{ node.type }}</span>
  </div>
</template>

<style scoped>
.st-cell {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
}

.st-cell :deep(.sd-field) {
  width: 100%;
  min-width: 0;
  margin: 0;
  gap: 0;
}

/* 列头 / 抽屉已有标题，隐藏封装组件自带 label */
.st-cell :deep(.sd-field__label) {
  display: none;
}

.st-cell__missing {
  color: var(--sd-color-danger, #f54a45);
  font-size: 12px;
}

/* 紧凑格子：压到约 32px，对齐氚云 inGrid */
.st-cell.compact :deep(.sd-input-wrap),
.st-cell.compact :deep(.sd-input-group),
.st-cell.compact :deep(.sd-number__wrap),
.st-cell.compact :deep(.sd-select__trigger),
.st-cell.compact :deep(.sd-date__trigger),
.st-cell.compact :deep(.sd-textarea) {
  min-height: var(--st-ctrl-h, 32px);
  height: var(--st-ctrl-h, 32px);
}

.st-cell.compact :deep(.sd-textarea textarea),
.st-cell.compact :deep(textarea.sd-control) {
  min-height: var(--st-ctrl-h, 32px);
  height: var(--st-ctrl-h, 32px);
  resize: none;
  padding-top: 4px;
  padding-bottom: 4px;
}

.st-cell.compact :deep(.sd-radio),
.st-cell.compact :deep(.sd-checkbox) {
  flex-wrap: nowrap;
  overflow: hidden;
}
</style>
