<script setup lang="ts">
/**
 * 左侧货架：按 menu 分组展示可拖拽控件。
 * 拖拽数据：application/x-scorpio-type = 插件 type
 */
import { computed } from 'vue'
import type { FieldPlugin } from '@scorpio/core'

const props = defineProps<{
  plugins: FieldPlugin[]
}>()

const emit = defineEmits<{
  add: [type: string]
}>()

const groups = computed(() => {
  const map = new Map<string, FieldPlugin[]>()
  for (const p of props.plugins) {
    const menu = p.shelf?.menu ?? 'main'
    if (!map.has(menu)) map.set(menu, [])
    map.get(menu)!.push(p)
  }
  return [...map.entries()]
})

const menuTitle: Record<string, string> = {
  main: '基础字段',
  layout: '布局',
}

function onDragStart(e: DragEvent, type: string) {
  e.dataTransfer?.setData('application/x-scorpio-type', type)
  e.dataTransfer!.effectAllowed = 'copy'
}
</script>

<template>
  <aside class="sd-shelf">
    <div v-for="[menu, list] in groups" :key="menu" class="sd-shelf__group">
      <div class="sd-shelf__title">{{ menuTitle[menu] || menu }}</div>
      <button
        v-for="p in list"
        :key="p.type"
        type="button"
        class="sd-shelf__item"
        draggable="true"
        @dragstart="onDragStart($event, p.type)"
        @click="emit('add', p.type)"
      >
        {{ p.shelf?.title || p.type }}
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sd-shelf {
  width: 200px;
  border-right: 1px solid var(--sd-color-border, #d0d7de);
  padding: 12px;
  overflow: auto;
  background: var(--sd-color-bg, #fff);
  font-family: var(--sd-font-family, system-ui);
}
.sd-shelf__title {
  font-size: 12px;
  color: var(--sd-color-muted, #656d76);
  margin: 8px 0 6px;
}
.sd-shelf__item {
  display: block;
  width: 100%;
  text-align: left;
  margin-bottom: 6px;
  padding: 8px 10px;
  border: 1px solid var(--sd-color-border, #d0d7de);
  border-radius: 6px;
  background: var(--sd-color-surface, #f6f8fa);
  cursor: grab;
  font-size: 13px;
}
.sd-shelf__item:hover {
  border-color: var(--sd-color-primary, #0969da);
}
</style>
