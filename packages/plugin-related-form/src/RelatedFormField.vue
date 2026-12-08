<script setup lang="ts">
/**
 * 关联表单 / 选记录
 * - 宿主 provide pickRelatedRecord 选记录
 * - props.fillMap：源字段 → 目标控件码；选中后 setFormValues 回填
 */
import { computed, inject } from 'vue'
import type { SdFieldProps } from '@scorpio/designer-ui'
import {
  fieldAdaptersKey,
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
  SdFieldLabel,
} from '@scorpio/designer-ui'
import { applyRelatedFillMap } from './relatedFill'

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

const displayField = computed(() =>
  String(props.node.props?.displayField || 'label'),
)

const display = computed(() => {
  const v = props.modelValue
  if (v == null || v === '') return ''
  if (typeof v === 'object' && v) {
    const o = v as Record<string, unknown>
    const key = displayField.value
    const raw = o[key] ?? o.label ?? o.title ?? o.name ?? o.id
    return raw == null ? '' : String(raw)
  }
  return String(v)
})

function applyFillMap(row: Record<string, unknown> | null) {
  const fillMap = props.node.props?.fillMap as
    | Record<string, string>
    | undefined
  const patch = applyRelatedFillMap(fillMap, row)
  if (!Object.keys(patch).length) return
  adapters?.setFormValues?.(patch)
}

async function onPick() {
  if (locked.value) return
  const pick = adapters?.pickRelatedRecord
  if (!pick) {
    console.info(
      '[RelatedForm] 请在宿主注入 pickRelatedRecord，或覆盖本插件',
    )
    return
  }
  const row = await pick({
    fieldCode: props.node.code,
    sourceKey: String(props.node.props?.sourceKey ?? ''),
  })
  if (row == null) return
  emit('update:modelValue', row)
  applyFillMap(row)
}

function onClear() {
  if (locked.value) return
  emit('update:modelValue', null)
  applyFillMap(null)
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
      <button
        type="button"
        class="sd-related__value"
        :class="{ 'is-empty': !display, 'is-locked': locked }"
        :disabled="locked"
        @click="onPick"
      >
        {{ display || '点击选择关联记录' }}
      </button>
      <button
        v-if="display && !locked"
        type="button"
        class="sd-related__clear"
        title="清除"
        aria-label="清除"
        @click.stop="onClear"
      >
        ×
      </button>
    </div>
  </div>
</template>

<style scoped>
.sd-related {
  position: relative;
  display: flex;
  align-items: stretch;
  width: 100%;
}
.sd-related__value {
  flex: 1;
  min-width: 0;
  padding: 0 28px 0 10px;
  height: 32px;
  line-height: 32px;
  border: 1px solid var(--sd-color-border, #d0d3d6);
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-primary, #107fff);
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  font: inherit;
}
.sd-related__value.is-empty {
  color: var(--sd-color-muted, #8f959e);
}
.sd-related__value.is-locked {
  cursor: not-allowed;
  color: var(--sd-color-muted, #8f959e);
  background: var(--sd-color-disabled-bg, #f3f5f8);
}
.sd-related__clear {
  position: absolute;
  top: 50%;
  right: 6px;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--sd-color-muted, #8f959e);
  transform: translateY(-50%);
  cursor: pointer;
  line-height: 1;
  font-size: 16px;
}
.sd-related__clear:hover {
  color: var(--sd-color-fg, #1f1f1f);
  background: var(--sd-color-border-soft, #f0f1f2);
}
</style>
