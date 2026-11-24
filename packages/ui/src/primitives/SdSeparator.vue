<script setup lang="ts">
/**
 * shadcn 思路分隔线
 */
withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
  }>(),
  { orientation: 'horizontal' },
)
</script>

<template>
  <div
    class="sd-separator"
    :class="`sd-separator--${orientation}`"
    role="separator"
    :aria-orientation="orientation"
  />
</template>

<style scoped>
.sd-separator--horizontal {
  width: 100%;
  height: 1px;
  background: var(--sd-color-border, #d0d7de);
  margin: var(--sd-space-2, 8px) 0;
}
.sd-separator--vertical {
  width: 1px;
  align-self: stretch;
  background: var(--sd-color-border, #d0d7de);
  margin: 0 var(--sd-space-2, 8px);
}
</style>
