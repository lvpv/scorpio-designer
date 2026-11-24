<script setup lang="ts">
/**
 * 右栏顶栏页签：控件属性 | 表单属性（对标验证仓 InspectorPanel）
 */
defineProps<{
  modelValue: string
  items: { value: string; label: string }[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div class="sd-side-tabs">
    <div class="sd-side-tabs__head" role="tablist" aria-label="属性面板">
      <button
        v-for="item in items"
        :key="item.value"
        type="button"
        role="tab"
        class="sd-side-tabs__tab"
        :class="{ 'is-on': modelValue === item.value }"
        :aria-selected="modelValue === item.value"
        @click="emit('update:modelValue', item.value)"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="sd-side-tabs__body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.sd-side-tabs {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--sd-color-panel, #fff);
}
.sd-side-tabs__head {
  flex: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  height: 44px;
  padding: 0 12px;
  border-bottom: 1px solid var(--sd-color-border, #dfdfdf);
  background: var(--sd-color-panel, #fff);
}
.sd-side-tabs__tab {
  border: 0;
  border-bottom: 2px solid transparent;
  margin-bottom: -1px;
  background: transparent;
  color: var(--sd-color-secondary, #646a73);
  font-size: 14px;
  font-weight: 400;
  line-height: 44px;
  cursor: pointer;
  transition:
    color 140ms var(--sd-ease, ease),
    border-color 140ms var(--sd-ease, ease);
}
.sd-side-tabs__tab:hover {
  color: var(--sd-color-fg, #1f1f1f);
}
.sd-side-tabs__tab.is-on {
  color: var(--sd-color-primary, #107fff);
  border-bottom-color: var(--sd-color-primary, #107fff);
  font-weight: 600;
}
.sd-side-tabs__body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--sd-color-panel, #fff);
}
</style>
