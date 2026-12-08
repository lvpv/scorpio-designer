<script setup lang="ts">
import { computed } from 'vue'
import { resolveIcon } from './formulaIcons'

const props = withDefaults(
  defineProps<{
    name: string
    size?: number | string
    strokeWidth?: number | string
  }>(),
  { size: 16 },
)

const nodes = computed(() => resolveIcon(props.name))
const stroke = computed(
  () => props.strokeWidth ?? 'var(--sd-icon-stroke, 1.75)',
)
</script>

<template>
  <svg
    class="sd-icon"
    xmlns="http://www.w3.org/2000/svg"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="stroke"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <component
      :is="tag"
      v-for="([tag, attrs], i) in nodes"
      :key="i"
      v-bind="attrs"
    />
  </svg>
</template>

<style>
.sd-icon {
  display: block;
  flex: none;
  color: var(--sd-color-icon, #1f1f1f);
  vertical-align: middle;
}
</style>
