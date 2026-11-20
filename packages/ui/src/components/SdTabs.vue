<script setup lang="ts">
/**
 * 页签布局（type: tabs）
 * props.tabs: string[] 页签名；children 按序对应各页（M2 简化：全部平铺在当前页槽）。
 */
import { ref, computed } from 'vue'
import type { SdFieldProps } from '../types'

const props = defineProps<SdFieldProps>()
const active = ref(0)

const tabs = computed(() => {
  const raw = props.node.props?.tabs
  if (Array.isArray(raw) && raw.length) return raw.map(String)
  return ['页签1']
})
</script>

<template>
  <div class="sd-layout">
    <div class="sd-layout__title">{{ node.label || '页签' }}</div>
    <div class="sd-tabs__headers">
      <button
        v-for="(tab, i) in tabs"
        :key="i"
        type="button"
        class="sd-tabs__tab"
        :class="{ 'is-active': active === i }"
        @click="active = i"
      >
        {{ tab }}
      </button>
    </div>
    <div class="sd-tabs__body">
      <slot :active="active" />
    </div>
  </div>
</template>

<style scoped>
.sd-tabs__body {
  min-height: 48px;
  display: flex;
  flex-direction: column;
  gap: var(--sd-space-2);
}
</style>
