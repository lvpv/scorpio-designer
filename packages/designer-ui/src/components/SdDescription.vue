<script setup lang="ts">
/**
 * 描述说明
 * - 默认按 Markdown 渲染（画布实时展示）
 * - 兼容旧 props.contentIsHtml
 */
import { computed } from 'vue'
import type { SdFieldProps } from '../types'
import { renderMarkdown, sanitizeHtml } from '../markdown/renderMarkdown'

const props = defineProps<SdFieldProps>()

const content = computed(() =>
  String(props.node.props?.content ?? props.node.props?.text ?? '请填写说明文字'),
)
const asHtml = computed(() => Boolean(props.node.props?.contentIsHtml))

const html = computed(() =>
  asHtml.value ? sanitizeHtml(content.value) : renderMarkdown(content.value),
)
</script>

<template>
  <div class="sd-description">
    <div
      v-if="html"
      class="sd-description__body"
      v-html="html"
    />
    <p v-else class="sd-description__text">请填写说明文字</p>
  </div>
</template>
