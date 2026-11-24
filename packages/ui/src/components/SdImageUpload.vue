<script setup lang="ts">
/**
 * 图片 · 氚云 imageUpload
 * - multiple=false（默认）：单图 · 空方块+ / 满仅缩略图
 * - multiple=true：上传多张 · 顶条虚线拖放 + 下方缩略图
 */
import { computed, watch } from 'vue'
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
/** 氚云「上传多张」 */
const multiple = computed(() => Boolean(props.node.props?.multiple))
const limit = computed(() => {
  if (!multiple.value) return 1
  return Number(props.node.props?.maxCount ?? props.node.props?.limit ?? 9) || 9
})
const maxSize = computed(
  () => Number(props.node.props?.maxSize ?? 20) || 20,
)
const accept = computed(() =>
  String(
    props.node.props?.acceptTypes ??
      props.node.props?.accept ??
      '.jpg,.jpeg,.png,.gif,.webp',
  ),
)
const enableCamera = computed(() => Boolean(props.node.props?.enableCamera))
const drag = computed(() => props.node.props?.drag !== false)
const autoUpload = computed(() => props.node.props?.autoUpload !== false)
const files = computed(() =>
  Array.isArray(props.modelValue) ? (props.modelValue as UploadFileItem[]) : [],
)

/** 关闭多图时裁到 1 张 */
watch(multiple, (on) => {
  if (on) return
  if (files.value.length > 1) emit('update:modelValue', files.value.slice(0, 1))
})
</script>

<template>
  <div class="sd-field">
    <SdFieldLabel
      :label="node.label || '图片'"
      :subtitle="subtitle"
      :tooltip="tooltip"
      :required="required"
    />
    <SdUploadPrimitive
      list-type="image"
      :model-value="files"
      :limit="limit"
      :multiple="multiple"
      :max-size="maxSize"
      :accept="accept"
      :drag="drag"
      :auto-upload="autoUpload"
      :enable-camera="enableCamera"
      :disabled="isDisabled"
      :readonly="readonly && !isDisabled"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </div>
</template>
