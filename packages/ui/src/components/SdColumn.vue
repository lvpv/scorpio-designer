<script setup lang="ts">
/**
 * 多列布局容器（type: column）
 * 子字段由设计器/渲染器通过默认插槽注入，不在此包内递归 Registry。
 */
import type { SdFieldProps } from '../types'

defineProps<SdFieldProps>()
</script>

<template>
  <div class="sd-layout">
    <div class="sd-layout__title">{{ node.label || '多列布局' }}</div>
    <div class="sd-column__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.sd-column__body {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--sd-space-2);
  min-height: 48px;
}
</style>
