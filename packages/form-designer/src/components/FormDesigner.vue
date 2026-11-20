<script setup lang="ts">
/**
 * 表单设计器三栏壳：货架 | 画布 | 属性。
 */
import { computed } from 'vue'
import type { FieldPlugin, FormSchema } from '@scorpio/core'
import { useFormDesigner } from '../composables/useFormDesigner'
import Shelf from './Shelf.vue'
import CanvasField from './CanvasField.vue'
import PropEditor from './PropEditor.vue'

const props = defineProps<{
  schema?: FormSchema
  plugins?: FieldPlugin[]
  shelfTypes?: string[]
}>()

const emit = defineEmits<{
  save: [schema: FormSchema]
  'update:schema': [schema: FormSchema]
}>()

const {
  schema,
  selectedCode,
  selectedNode,
  shelfPlugins,
  registry,
  getSchema,
  setSchema,
  registerPlugin,
  select,
  addField,
  patchSelected,
  removeSelected,
  replaceRules,
  undo,
  redo,
  canUndo,
  canRedo,
} = useFormDesigner({
  schema: props.schema,
  plugins: props.plugins,
  shelfTypes: props.shelfTypes,
})

const selectedPlugin = computed(() =>
  selectedNode.value ? registry.value.get(selectedNode.value.type) ?? null : null,
)

function onRootDrop(e: DragEvent) {
  e.preventDefault()
  const type = e.dataTransfer?.getData('application/x-scorpio-type')
  if (type) addField(type)
}

function onRootDragOver(e: DragEvent) {
  e.preventDefault()
}

function setVisibility(payload: { field: string; value: string } | null) {
  const target = selectedCode.value
  if (!target) return
  const rest = (schema.value.rules ?? []).filter(
    (r) => !(r.kind === 'visibility' && r.target === target),
  )
  if (!payload) {
    replaceRules(rest)
    return
  }
  replaceRules([
    ...rest,
    {
      kind: 'visibility',
      target,
      when: { operator: 'eq', field: payload.field, value: payload.value },
    },
  ])
}

function onSave() {
  const s = getSchema()
  emit('update:schema', s)
  emit('save', s)
}

defineExpose({
  getSchema,
  setSchema,
  registerPlugin,
  undo,
  redo,
})
</script>

<template>
  <div class="sd-designer">
    <header class="sd-designer__toolbar">
      <strong>{{ schema.title || '表单设计器' }}</strong>
      <div class="sd-designer__actions">
        <button type="button" :disabled="!canUndo" @click="undo()">撤销</button>
        <button type="button" :disabled="!canRedo" @click="redo()">重做</button>
        <button type="button" :disabled="!selectedCode" @click="removeSelected()">删除</button>
        <button type="button" class="is-primary" @click="onSave">保存</button>
      </div>
    </header>

    <div class="sd-designer__body">
      <Shelf :plugins="shelfPlugins" @add="addField($event)" />

      <main
        class="sd-designer__canvas"
        @dragover="onRootDragOver"
        @drop="onRootDrop"
        @click="select(null)"
      >
        <p v-if="!schema.fields.length" class="sd-designer__hint">
          从左侧拖入或点击添加控件
        </p>
        <CanvasField
          v-for="node in schema.fields"
          :key="node.code"
          :node="node"
          :registry="registry"
          :selected-code="selectedCode"
          @select="select"
          @drop-type="addField($event.type, $event.containerCode)"
        />
      </main>

      <PropEditor
        :node="selectedNode"
        :plugin="selectedPlugin"
        :rules="schema.rules || []"
        @patch="patchSelected"
        @set-visibility="setVisibility"
      />
    </div>
  </div>
</template>

<style scoped>
.sd-designer {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 520px;
  border: 1px solid var(--sd-color-border, #d0d7de);
  border-radius: 8px;
  overflow: hidden;
  background: var(--sd-color-bg, #fff);
  color: var(--sd-color-fg, #1f2328);
  font-family: var(--sd-font-family, system-ui);
}
.sd-designer__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border-bottom: 1px solid var(--sd-color-border, #d0d7de);
  background: var(--sd-color-surface, #f6f8fa);
}
.sd-designer__actions {
  display: flex;
  gap: 8px;
}
.sd-designer__actions button {
  border: 1px solid var(--sd-color-border, #d0d7de);
  background: #fff;
  border-radius: 6px;
  padding: 4px 10px;
  cursor: pointer;
  font: inherit;
}
.sd-designer__actions button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sd-designer__actions button.is-primary {
  background: var(--sd-color-primary, #0969da);
  border-color: var(--sd-color-primary, #0969da);
  color: #fff;
}
.sd-designer__body {
  display: flex;
  flex: 1;
  min-height: 0;
}
.sd-designer__canvas {
  flex: 1;
  padding: 16px;
  overflow: auto;
  background: #fafbfc;
}
.sd-designer__hint {
  color: var(--sd-color-muted, #656d76);
  text-align: center;
  margin-top: 48px;
}
</style>
