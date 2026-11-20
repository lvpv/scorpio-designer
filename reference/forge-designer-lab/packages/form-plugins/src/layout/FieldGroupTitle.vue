<script setup>
/**
 * 分组标题 + 预览态嵌套子字段（递归 CanvasField 经 formRuntime 注入）
 */
import { computed, inject } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'
import { groupTitleAlign } from '../fieldKinds.js'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: true },
  collapsed: { type: Boolean, default: false },
  nestedChildren: { type: Array, default: () => [] },
})

const emit = defineEmits(['toggle-collapse'])

const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)
const CanvasField = computed(() => formRuntime?.CanvasField)
const groupAlign = computed(() => groupTitleAlign(props.field))
const nestedList = computed(() => Array.isArray(props.nestedChildren) ? props.nestedChildren : [])

function toggleCollapse(event) {
  event?.stopPropagation?.()
  emit('toggle-collapse')
}
</script>

<template>
  <div
    class="form-group-title"
    :class="[`title-align-${groupAlign}`, { 'title-collapsed': collapsed }]"
  >
    <div
      class="title-header"
      :class="{ preview: !designing }"
      @click="!designing && toggleCollapse($event)"
    >
      <h4 class="title-text">
        <div>{{ field.label || '分组标题' }}</div>
      </h4>
      <button
        type="button"
        class="title-icon"
        title="折叠/展开"
        aria-label="折叠/展开"
        @click.stop="toggleCollapse"
        @mousedown.stop
        @pointerdown.stop
      >
        <component :is="Icon" v-if="Icon" name="chevronDown" :size="16" />
      </button>
    </div>
    <div class="title-divider" />
    <div v-if="nestedList.length && CanvasField" class="title-content">
      <component
        :is="CanvasField"
        v-for="child in nestedList"
        :key="child.id"
        :field="child"
        :active="false"
        :designing="false"
      />
    </div>
  </div>
</template>

<style scoped>
.form-group-title {
  width: 100%;
  margin-top: 4px;
}
.title-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin: 0 4px;
}
.title-header.preview {
  cursor: pointer;
}
.title-text {
  flex: 1;
  margin: 0;
  color: #107fff;
  font-weight: 600;
  font-size: 16px;
  line-height: 24px;
  text-align: left;
}
.title-text div {
  display: inline-block;
  height: 100%;
  padding-bottom: 8px;
  border-bottom: 3px solid rgba(56, 156, 255, 0.4);
}
.title-align-center .title-text { text-align: center; }
.title-align-right .title-text { text-align: right; }
.title-icon {
  position: relative;
  z-index: 3;
  flex: 0 0 30px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 24px;
  margin-top: 4px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transform: rotate(180deg);
  transition: transform 0.3s ease-in-out;
}
.form-group-title.title-collapsed .title-icon {
  transform: rotate(0);
}
.title-divider {
  height: 1px;
  margin: 0 4px 3px;
  background-color: rgba(56, 156, 255, 0.4);
}
.title-content {
  display: block;
}
.form-group-title.title-collapsed .title-content {
  display: none;
}
</style>
