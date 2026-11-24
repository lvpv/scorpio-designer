<script setup lang="ts">
/** 附件 · 氚云 fileUpload + EP Upload · shadcn 风格壳 */
import { computed } from 'vue'
import type { SdFieldProps, UploadFileItem } from '../types'
import {
  fieldDisabled,
  fieldReadonly,
  fieldSubtitle,
  fieldTooltip,
} from '../fieldChrome'
import SdFieldLabel from './SdFieldLabel.vue'
import SdUploadPrimitive from '../primitives/SdUploadPrimitive.vue'

const props = defineProps<SdFieldProps>()
const emit = defineEmits<{ 'update:modelValue': [value: UploadFileItem[]] }>()

const required = computed(() => Boolean(props.node.props?.required))
const tooltip = computed(() => fieldTooltip(props.node))
const subtitle = computed(() => fieldSubtitle(props.node))
const isDisabled = computed(() =>
  fieldDisabled(props.node, props.disabled, props.preview),
)
const readonly = computed(() => fieldReadonly(props.node))
const limit = computed(
  () => Number(props.node.props?.maxCount ?? props.node.props?.limit ?? 9) || 9,
)
const maxSize = computed(
  () => Number(props.node.props?.maxSize ?? 10) || 10,
)
const accept = computed(() =>
  String(props.node.props?.acceptTypes ?? props.node.props?.accept ?? ''),
)
const drag = computed(() => props.node.props?.drag !== false)
const autoUpload = computed(() => props.node.props?.autoUpload !== false)
const files = computed(() =>
  Array.isArray(props.modelValue) ? (props.modelValue as UploadFileItem[]) : [],
)
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '附件'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdUploadPrimitive
      list-type="file"
      :model-value="files"
      :limit="limit"
      :max-size="maxSize"
      :accept="accept"
      :drag="drag"
      :auto-upload="autoUpload"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
