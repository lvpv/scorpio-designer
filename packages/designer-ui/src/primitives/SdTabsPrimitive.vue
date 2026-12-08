<script setup lang="ts">
/**
 * Tabs 原语 · Reka Tabs + --sd-* 皮肤
 * - variant=segment：shadcn 分段
 * - variant=line：氚云/画布下划线
 */
import { TabsContent, TabsList, TabsTrigger } from 'reka-ui'
import { Tabs } from '../shadcn'
import type { SdTabsItem } from './tabsTypes'

const props = withDefaults(
  defineProps<{
    modelValue: string
    items: SdTabsItem[]
    variant?: 'segment' | 'line'
    /** 仅渲染页签条，内容由外层 slot / 设计器 Sortable 接管 */
    listOnly?: boolean
  }>(),
  {
    variant: 'segment',
    listOnly: false,
  },
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onUpdate(v: string | number) {
  emit('update:modelValue', String(v))
}
</script>

<template>
  <Tabs
    class="sd-tabs-primitive"
    :class="[`sd-tabs-primitive--${variant}`, { 'is-list-only': listOnly }]"
    :model-value="modelValue"
    @update:model-value="onUpdate"
  >
    <TabsList class="sd-tabs-primitive__list" data-slot="tabs-list">
      <TabsTrigger
        v-for="item in items"
        :key="item.value"
        class="sd-tabs-primitive__trigger"
        data-slot="tabs-trigger"
        :value="item.value"
        :disabled="item.disabled"
        :class="{ 'is-active': item.value === modelValue }"
      >
        <span class="sd-tabs-primitive__label">{{ item.label }}</span>
      </TabsTrigger>
    </TabsList>
    <TabsContent
      v-if="!listOnly"
      class="sd-tabs-primitive__content"
      data-slot="tabs-content"
      :value="modelValue"
      :force-mount="true"
    >
      <slot :active="modelValue" />
    </TabsContent>
  </Tabs>
</template>

<style scoped>
.sd-tabs-primitive {
  display: flex;
  flex-direction: column;
  gap: var(--sd-space-2, 8px);
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  font-family: var(--sd-font-family);
}
.sd-tabs-primitive.is-list-only {
  gap: 0;
}

.sd-tabs-primitive__list {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: var(--sd-space-1, 4px);
  box-sizing: border-box;
  max-width: 100%;
}

.sd-tabs-primitive__trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
  font-family: inherit;
  font-size: var(--sd-font-size-sm, 13px);
  font-weight: var(--sd-font-weight-medium, 500);
  line-height: 1.2;
  white-space: nowrap;
  cursor: pointer;
  transition:
    color var(--sd-duration, 140ms) var(--sd-ease),
    background var(--sd-duration, 140ms) var(--sd-ease),
    border-color var(--sd-duration, 140ms) var(--sd-ease),
    box-shadow var(--sd-duration, 140ms) var(--sd-ease);
}
.sd-tabs-primitive__trigger:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sd-tabs-primitive__trigger:focus-visible {
  outline: 2px solid var(--sd-color-primary, #3370ff);
  outline-offset: 2px;
}
.sd-tabs-primitive__label {
  pointer-events: none;
}

.sd-tabs-primitive--segment .sd-tabs-primitive__list {
  width: fit-content;
  max-width: 100%;
  padding: 3px;
  border-radius: var(--sd-radius-sm, 6px);
  /* 凹槽轨道：亮色偏灰、暗色贴 surface，禁止写死 #fff */
  background: var(--sd-color-surface, #f7f8fa);
  border: 1px solid var(--sd-color-divider, #eff0f1);
  box-shadow: none;
}
.sd-tabs-primitive--segment .sd-tabs-primitive__trigger {
  height: 28px;
  padding: 0 12px;
  border-radius: var(--sd-radius-xs, 4px);
  color: var(--sd-color-secondary, #646a73);
}
.sd-tabs-primitive--segment .sd-tabs-primitive__trigger:hover:not(:disabled):not(.is-active):not([data-state='active']) {
  color: var(--sd-color-fg, #1f2329);
  background: color-mix(in srgb, var(--sd-color-fg, #1f2329) 6%, transparent);
}
.sd-tabs-primitive--segment .sd-tabs-primitive__trigger.is-active,
.sd-tabs-primitive--segment .sd-tabs-primitive__trigger[data-state='active'] {
  color: var(--sd-color-primary, #3370ff);
  /* 抬升面：chrome（亮=#fff / 暗=#1f1f1f）相对 surface 分层 */
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  box-shadow:
    var(--sd-shadow-xs, 0 1px 2px rgba(31, 35, 41, 0.06)),
    0 0 0 1px var(--sd-color-border, #dee0e3);
  font-weight: var(--sd-font-weight-semibold, 600);
}

.sd-tabs-primitive--line .sd-tabs-primitive__list {
  width: 100%;
  gap: 0;
  padding: 0 4px;
  border-bottom: 1px solid var(--sd-color-border, #e5e6eb);
  background: var(--sd-color-surface, #f7f8fa);
  border-radius: var(--sd-radius-xs, 4px) var(--sd-radius-xs, 4px) 0 0;
}
.sd-tabs-primitive--line .sd-tabs-primitive__trigger {
  height: 36px;
  padding: 0 14px;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  border-radius: 0;
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
}
.sd-tabs-primitive--line .sd-tabs-primitive__trigger:hover:not(:disabled):not(.is-active):not([data-state='active']) {
  color: var(--sd-color-fg, #1f2329);
}
.sd-tabs-primitive--line .sd-tabs-primitive__trigger.is-active,
.sd-tabs-primitive--line .sd-tabs-primitive__trigger[data-state='active'] {
  color: var(--sd-color-primary, #3370ff);
  border-bottom-color: var(--sd-color-primary, #3370ff);
  background: var(--sd-color-chrome, var(--sd-color-bg, #fff));
  font-weight: var(--sd-font-weight-semibold, 600);
}

.sd-tabs-primitive__content {
  min-width: 0;
  box-sizing: border-box;
}
</style>
