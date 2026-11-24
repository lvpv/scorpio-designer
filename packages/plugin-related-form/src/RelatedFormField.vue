<script setup lang="ts">
/**
 * 关联表单 / 选记录 · 最小壳
 * 宿主 provide fieldAdapters 扩展或覆盖本插件；数据源由宿主注入。
 */
import { computed, inject } from 'vue'
import type { SdFieldProps } from '@scorpio/ui'
import {
  fieldAdaptersKey,
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
  SdButton,
  SdFieldLabel,
} from '@scorpio/ui'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()
const adapters = inject(fieldAdaptersKey, null)

const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const locked = computed(
  () =>
    fieldDisabled(props.node, props.disabled, props.preview) ||
    fieldReadonly(props.node),
)

const display = computed(() => {
  const v = props.modelValue
  if (v == null || v === '') return ''
  if (typeof v === 'object' && v && 'label' in (v as object)) {
    return String((v as { label?: string }).label ?? '')
  }
  return String(v)
})

async function onPick() {
  if (locked.value) return
  const pick = (adapters as { pickRelatedRecord?: () => Promise<unknown> } | null)
    ?.pickRelatedRecord
  if (!pick) {
    console.info(
      '[RelatedForm] 请在宿主注入 pickRelatedRecord，或覆盖本插件',
    )
    return
  }
  const row = await pick()
  if (row != null) emit('update:modelValue', row)
}
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '关联表单'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="Boolean(node.props?.required)"
    />
    <div class="sd-related">
      <span class="sd-related__value">{{ display || '未选择' }}</span>
      <SdButton
        type="button"
        variant="outline"
        size="sm"
        :disabled="locked"
        @click="onPick"
      >
        选择
      </SdButton>
    </div>
  </div>
</template>

<style scoped>
.sd-related {
  display: flex;
  align-items: center;
  gap: 8px;
}
.sd-related__value {
  flex: 1;
  min-width: 0;
  padding: 0 10px;
  height: 32px;
  line-height: 32px;
  border: 1px solid var(--sd-color-border, #d0d3d6);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f1f1f);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
