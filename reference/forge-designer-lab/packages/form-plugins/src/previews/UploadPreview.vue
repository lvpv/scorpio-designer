<script setup>
import { computed } from 'vue'
import { usePreviewFieldValue } from './usePreviewFieldValue'
import './previewShared.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const { key, locked } = usePreviewFieldValue(props)
const isImage = computed(() => key.value === 'imageUpload' || key.value === 'aiOcr')
const isAi = computed(() => key.value === 'aiOcr')
</script>

<template>
  <div v-if="isImage" class="upload image">
    <div class="image-slot">
      <span class="plus">{{ isAi ? 'AI' : '+' }}</span>
      <span>
        <template v-if="isAi">{{ field.props?.placeholder || '上传图片进行识别' }}</template>
        <template v-else>{{ field.props?.enableCamera ? '上传/拍照' : '上传图片' }}</template>
      </span>
    </div>
    <span v-if="!isAi" class="hint">
      最多 {{ field.props?.maxCount || 9 }} 张，单图 ≤ {{ field.props?.maxSize || 10 }}MB
      <template v-if="field.props?.acceptTypes"> · {{ field.props.acceptTypes }}</template>
    </span>
  </div>
  <div v-else class="upload file">
    <n-button size="small" :disabled="locked">选择文件</n-button>
    <span class="hint">
      最多 {{ field.props?.maxCount || 9 }} 个，单文件 ≤ {{ field.props?.maxSize || 20 }}MB
      <template v-if="field.props?.acceptTypes"> · {{ field.props.acceptTypes }}</template>
    </span>
  </div>
</template>
