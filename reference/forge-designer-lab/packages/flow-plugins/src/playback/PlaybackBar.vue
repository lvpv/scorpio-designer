<script setup>
import { computed, inject } from 'vue'
import { flowKey } from '@forge/designer-core'

const flow = inject(flowKey)
const pb = computed(() => flow.playback)
const status = computed(() => pb.value?.status || 'idle')
const playing = computed(() => status.value === 'playing')
const label = computed(() => {
  if (status.value === 'playing')
    return '暂停'
  if (status.value === 'paused')
    return '继续'
  if (status.value === 'done')
    return '重播'
  return '流程回放'
})
const progressPct = computed(() => {
  const total = pb.value?.frames?.length || 0
  if (!total)
    return 0
  const idx = pb.value?.index ?? -1
  return Math.round(Math.min(1, Math.max(0, (idx + 1) / total)) * 100)
})
</script>

<template>
  <div class="playback-bar" role="toolbar" aria-label="流程回放">
    <button type="button" class="primary" @click="flow.togglePlayback()">
      {{ label }}
    </button>
    <button type="button" :disabled="status === 'idle'" @click="flow.stopPlayback()">
      结束
    </button>
    <div class="track" aria-hidden="true">
      <i :style="{ width: `${progressPct}%` }" />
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
  z-index: 6;
  left: 12px;
  top: 12px;
  right: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 560px;
  padding: 6px 8px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--bg-chrome);
  box-shadow: var(--shadow-paper);
}
button {
  flex: none;
  height: 28px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text-secondary);
  font-size: 12px;
  transition: background 120ms var(--ease), color 120ms var(--ease), border-color 120ms var(--ease);
}
button:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}
button:disabled {
  opacity: 0.4;
}
button.primary {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}
button.primary:hover {
  background: var(--accent-hover);
  color: #fff;
}
.track {
  position: relative;
  flex: 1;
  min-width: 48px;
  height: 4px;
  border-radius: 99px;
  background: var(--bg-muted);
  overflow: hidden;
}
.track i {
  display: block;
  height: 100%;
  background: var(--accent);
  border-radius: 99px;
  transition: width 180ms var(--ease);
}
.meta {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-tertiary);
  font-size: 11px;
  white-space: nowrap;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  margin-right: -2px;
}
.dot.finished { background: #e9f8ef; border: 1px solid #6bcf9a; }
.dot.working { background: #37abfd; }
.dot.pending { background: #f7f8fa; border: 1px solid #d0d3d6; }
</style>
