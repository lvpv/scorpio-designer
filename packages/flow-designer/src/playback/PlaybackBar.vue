<script setup lang="ts">
import { computed } from 'vue'
import type { PlayStatus } from './useFlowPlayback'

const props = defineProps<{
  status: PlayStatus
  progress: number
}>()
const emit = defineEmits<{
  toggle: []
  stop: []
}>()

const label = computed(() => {
  if (props.status === 'playing') return '暂停'
  if (props.status === 'paused') return '继续'
  if (props.status === 'done') return '重播'
  return '流程回放'
})
</script>

<template>
  <div class="playback-bar" role="toolbar" aria-label="流程回放">
    <button type="button" class="primary" @click="emit('toggle')">
      {{ label }}
    </button>
    <button type="button" :disabled="status === 'idle'" @click="emit('stop')">
      结束
    </button>
    <div class="track" aria-hidden="true">
      <i :style="{ width: `${progress}%` }" />
    </div>
    <span class="meta">
      <i class="dot finished" />已流转
      <i class="dot working" />处理中
      <i class="dot pending" />未流转
    </span>
  </div>
</template>

<style scoped>
.playback-bar {
  position: absolute;
  z-index: 30;
  left: 12px;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 560px;
  padding: 6px 8px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: 6px;
  background: var(--sd-color-bg, #fff);
  box-shadow: var(--sd-shadow-pop, 0 1px 4px rgba(31, 35, 41, 0.08));
}
button {
  flex: none;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--sd-color-border, #e5e6eb);
  border-radius: 3px;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-secondary, #646a73);
  font-size: 12px;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease, border-color 120ms ease;
}
button:hover:not(:disabled) {
  border-color: var(--sd-color-primary, #2d7bff);
  color: var(--sd-color-primary, #2d7bff);
  background: var(--sd-color-primary-soft, #e8f1ff);
}
button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
button.primary {
  border-color: var(--sd-color-primary, #2d7bff);
  background: var(--sd-color-primary, #2d7bff);
  color: var(--sd-color-primary-fg, #fff);
}
button.primary:hover {
  background: var(--sd-color-primary-hover, #1b66ea);
  color: var(--sd-color-primary-fg, #fff);
}
.track {
  position: relative;
  flex: 1;
  min-width: 48px;
  height: 4px;
  border-radius: 99px;
  background: var(--sd-color-surface, #f2f3f5);
  overflow: hidden;
}
.track i {
  display: block;
  height: 100%;
  background: var(--sd-color-primary, #2d7bff);
  border-radius: 99px;
  transition: width 180ms ease;
}
.meta {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--sd-color-muted, #8f959e);
  font-size: 11px;
  white-space: nowrap;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  margin-right: -2px;
  display: inline-block;
}
.dot.finished {
  background: var(--sd-color-success-soft, #e9f8ef);
  border: 1px solid var(--sd-color-success, #6bcf9a);
}
.dot.working {
  background: var(--sd-color-info, #37abfd);
}
.dot.pending {
  background: var(--sd-color-surface, #f7f8fa);
  border: 1px solid var(--sd-color-border-strong, #d0d3d6);
}
</style>
