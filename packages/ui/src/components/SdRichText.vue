<script setup lang="ts">
/** 富文本 · Markdown 字符串值（复用 TipTap 编辑器） */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import { renderMarkdown } from '../markdown/renderMarkdown'
import SdFieldLabel from './SdFieldLabel.vue'
import SdMarkdownEditor from '../primitives/SdMarkdownEditor.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const readonly = computed(
  () => fieldReadonly(props.node) || Boolean(props.preview),
)
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const content = computed(() => String(props.modelValue ?? ''))
const html = computed(() => renderMarkdown(content.value))
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '富文本'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <div
      v-if="readonly || isDisabled || preview"
      class="sd-richtext-preview sd-md"
      v-html="html"
    />
    <SdMarkdownEditor
      v-else
      :model-value="content"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
