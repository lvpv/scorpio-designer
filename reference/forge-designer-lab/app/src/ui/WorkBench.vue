<script setup>
defineProps({
  left: { type: Boolean, default: true },
  right: { type: Boolean, default: true },
  leftWidth: { type: Number, default: 268 },
  rightWidth: { type: Number, default: 320 },
})
</script>

<template>
  <div
    class="bench"
    :class="{ 'no-left': !left, 'no-right': !right }"
    :style="{
      '--left-w': `${leftWidth}px`,
      '--right-w': `${rightWidth}px`,
    }"
  >
    <aside v-if="left" class="left">
      <slot name="left" />
    </aside>
    <main class="stage">
      <slot />
    </main>
    <aside v-if="right" class="right">
      <slot name="right" />
    </aside>
  </div>
</template>

<style scoped>
.bench {
  height: 100%;
  min-height: 0;
  display: grid;
  grid-template-columns: var(--left-w) minmax(0, 1fr) var(--right-w);
  grid-template-rows: minmax(0, 1fr);
  background: var(--bg-app);
  overflow: hidden;
}
.bench.no-left {
  grid-template-columns: minmax(0, 1fr) var(--right-w);
}
.bench.no-right {
  grid-template-columns: var(--left-w) minmax(0, 1fr);
}
.bench.no-left.no-right {
  grid-template-columns: minmax(0, 1fr);
}
.left,
.right,
.stage {
  min-width: 0;
  min-height: 0;
  height: 100%;
  max-height: 100%;
}
/* 左栏：自身独立滚动（禁止横滚） */
.left {
  overflow-x: hidden;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--bg-chrome);
  border-right: 1px solid var(--line);
}
/* 中栏：自身独立滚动（画布不再套一层滚动） */
.stage {
  overflow: auto;
  overscroll-behavior: contain;
  background: var(--bg-app);
  isolation: isolate;
}
/* 右栏：头固定、身滚动 —— 外层不滚，交给 SideTabs.body */
.right {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--bg-chrome);
  border-left: 1px solid var(--line);
}
</style>
