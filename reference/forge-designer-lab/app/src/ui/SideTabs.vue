<script setup>
defineProps({
  modelValue: { type: String, required: true },
  items: { type: Array, required: true },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="side-tabs">
    <div class="tabs" role="tablist">
      <button
        v-for="item in items"
        :key="item.value"
        type="button"
        role="tab"
        :class="{ on: modelValue === item.value }"
        @click="$emit('update:modelValue', item.value)"
      >
        {{ item.label }}
      </button>
    </div>
    <div class="body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.side-tabs {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.tabs {
  flex: none;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  height: 40px;
  border-bottom: 1px solid var(--line);
  background: var(--bg-chrome);
}
.tabs button {
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text);
  font-size: 14px;
  line-height: 40px;
  transition: color 120ms var(--ease), border-color 120ms var(--ease);
}
.tabs button:hover:not(.on) {
  color: var(--accent);
}
.tabs button.on {
  color: var(--accent);
  border-bottom-color: var(--accent);
  font-weight: 500;
}
.body {
  flex: 1;
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
}
</style>
