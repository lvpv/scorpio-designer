<script setup>
/**
 * 按 Registry 解析字段 Preview；未注册或未提供 Preview 时回退 InputPreview。
 */
import { computed, inject } from 'vue'
import { registryKey } from '@forge/designer-core'
import { InputPreview } from './previews/index.js'
import './previews/fieldControlTheme.css'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const registry = inject(registryKey, null)

const PreviewComp = computed(() => {
  const plugin = registry?.getField?.(props.field.componentKey)
    || registry?.getField?.(props.field.shelfType)
  return plugin?.Preview || InputPreview
})
</script>

<template>
  <div class="preview">
    <component
      :is="PreviewComp"
      :field="field"
      :designing="designing"
      :compact="compact"
    />
  </div>
</template>

<style scoped>
.preview {
  width: 100%;
  min-width: 0;
}
</style>
