<script setup lang="ts">
/**
 * 页签布局字段（type: tabs）· 运行态
 * 设计态由 form-designer TabsLayout 接管 Sortable；此处消费 SdTabsPrimitive。
 * 运行态无子字段：整块不渲染（对标空多列）。
 */
import { computed, ref, watch } from 'vue'
import type { SdFieldProps } from '../types'
import SdTabsPrimitive from '../primitives/SdTabsPrimitive.vue'
import type { SdTabsItem } from '../primitives/tabsTypes'

const props = defineProps<SdFieldProps>()

const tabs = computed(() => {
  const raw = props.node.props?.tabs
  if (!Array.isArray(raw) || !raw.length) {
    return [
      { key: 'tab_1', label: '页签1' },
      { key: 'tab_2', label: '页签2' },
    ]
  }
  return raw.map((item, index) => {
    if (typeof item === 'string') return { key: `tab_${index + 1}`, label: item }
    const row = (item || {}) as { key?: string; label?: string; text?: string }
    return {
      key: row.key || `tab_${index + 1}`,
      label: row.label || row.text || `页签${index + 1}`,
    }
  })
})

const items = computed<SdTabsItem[]>(() =>
  tabs.value.map((tab) => ({ value: tab.key, label: tab.label })),
)

function resolveActive(list = tabs.value): string {
  const fromProps = String(props.node.props?.activeTabKey || '')
  if (fromProps && list.some((tab) => tab.key === fromProps)) return fromProps
  return list[0]?.key || ''
}

const activeKey = ref(resolveActive())

watch(
  tabs,
  (list) => {
    if (!list.some((tab) => tab.key === activeKey.value)) {
      activeKey.value = resolveActive(list)
    }
  },
  { deep: true },
)

watch(
  () => props.node.props?.activeTabKey,
  () => {
    const next = resolveActive()
    if (next && next !== activeKey.value) activeKey.value = next
  },
)

const designing = computed(() => Boolean(props.preview))
const hasChildren = computed(() => (props.node.children?.length ?? 0) > 0)
</script>

<template>
  <div
    v-if="designing || hasChildren"
    class="sd-layout sd-tabs"
    :class="{ 'is-designing': designing, 'is-empty': designing && !hasChildren }"
  >
    <SdTabsPrimitive
      v-model="activeKey"
      :items="items"
      variant="segment"
      :list-only="designing && !hasChildren"
    >
      <div v-if="hasChildren || !designing" class="sd-tabs__body">
        <slot :active="activeKey" />
      </div>
    </SdTabsPrimitive>
    <div
      v-if="designing && !hasChildren"
      class="sd-tabs__placeholder"
    >
      拖入字段到页签内容区
    </div>
  </div>
</template>

<style scoped>
.sd-tabs {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}
.sd-tabs.is-empty {
  display: flex;
  flex-direction: column;
  gap: var(--sd-space-2);
  padding: var(--sd-space-2);
  border: 1px dashed var(--sd-color-border);
  border-radius: var(--sd-radius-xs);
  background: color-mix(in srgb, var(--sd-color-surface) 70%, var(--sd-color-bg, #fff));
}
.sd-tabs__body {
  display: flex;
  flex-direction: column;
  gap: var(--sd-space-2);
  min-height: 0;
  min-width: 0;
  box-sizing: border-box;
  padding: var(--sd-space-2);
  border: 1px solid var(--sd-color-border);
  border-radius: var(--sd-radius-xs);
  background: var(--sd-color-bg, #fff);
}
.sd-tabs.is-designing:not(.is-empty) .sd-tabs__body {
  border-style: dashed;
  background: var(--sd-color-bg, #fff);
}
.sd-tabs__placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  color: var(--sd-color-muted);
  font-size: 12px;
}
</style>
