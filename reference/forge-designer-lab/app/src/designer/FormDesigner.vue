<script setup>
import { computed, markRaw, onBeforeUnmount, onMounted, provide, reactive, ref, watch } from 'vue'
import AppShell from '@/ui/AppShell.vue'
import WorkBench from '@/ui/WorkBench.vue'
import SideTabs from '@/ui/SideTabs.vue'
import Icon from '@/ui/Icon.vue'
import { CanvasField, ComponentShelf, FormCanvas } from '@forge/form-plugins'
import FieldInspector from './FieldInspector.vue'
import FormInspector from './FormInspector.vue'
import { registryKey, formRuntimeKey } from '@forge/designer-core'
import { createDesignerRegistry } from '@/plugins'
import { formRuntimeValue } from '@/runtime/provideFormRuntime'
import { designerKey } from './designerContext'
import { useFormDesigner } from './useFormDesigner'

const props = defineProps({
  /** 宿主扩展字段插件（覆盖同 type 内置） */
  plugins: { type: Array, default: () => [] },
})

const emit = defineEmits(['save'])

const designer = reactive(useFormDesigner())
const registry = createDesignerRegistry({ fields: props.plugins })
provide(designerKey, designer)
provide(registryKey, registry)
provide(formRuntimeKey, {
  ...formRuntimeValue(),
  CanvasField: markRaw(CanvasField),
  Icon: markRaw(Icon),
})

const formPane = ref('graph')
const tab = ref(designer.state.selectedId ? 'field' : 'form')
const copyHint = ref('')
const tabItems = computed(() => [
  { value: 'field', label: '控件属性' },
  { value: 'form', label: '表单属性' },
])

watch(() => designer.state.selectedId, (id) => {
  tab.value = id ? 'field' : 'form'
})

watch(() => designer.state.mode, (mode) => {
  // 仅进入预览时清空，避免预览中选人后被误清
  if (mode === 'preview') {
    designer.clearPreviewValues()
    tab.value = designer.state.selectedId ? 'field' : 'form'
  }
})

function openSchema() {
  copyHint.value = ''
  designer.state.showJson = true
}

function onSave() {
  const schema = designer.getSchema()
  emit('save', schema)
  openSchema()
}

async function copySchema() {
  try {
    await navigator.clipboard.writeText(designer.jsonText)
    copyHint.value = '已复制'
    window.setTimeout(() => { copyHint.value = '' }, 1500)
  }
  catch {
    copyHint.value = '复制失败，请手动全选'
  }
}

function onKeydown(event) {
  const typing = event.target instanceof HTMLElement
    && event.target.closest('input, textarea, [contenteditable="true"]')
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    event.preventDefault()
    if (event.shiftKey)
      designer.redo()
    else
      designer.undo()
    return
  }
  if (!typing && (event.key === 'Backspace' || event.key === 'Delete')) {
    event.preventDefault()
    designer.removeField()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

defineExpose({
  getSchema: () => designer.getSchema(),
  openSchema,
})
</script>

<template>
  <AppShell
    :title="designer.schema.formName"
    :form-pane="formPane"
    @update:title="value => { designer.commitBefore(); designer.schema.formName = value }"
    @update:form-pane="value => formPane = value"
    @undo="designer.undo()"
    @redo="designer.redo()"
    @save="onSave"
    @style="() => {}"
    @more="openSchema"
  >
    <template #toolbar>
      <div class="preview-switch">
        <button type="button" :class="{ on: designer.state.mode === 'design' }" @click="designer.state.mode = 'design'">设计</button>
        <button type="button" :class="{ on: designer.state.mode === 'preview' }" @click="designer.state.mode = 'preview'">预览</button>
      </div>
      <div class="devices">
        <button
          v-for="item in designer.devices"
          :key="item.id"
          type="button"
          :class="{ on: designer.state.device === item.id }"
          @click="designer.state.device = item.id"
        >
          {{ item.label }}
        </button>
      </div>
      <span class="sep" />
      <button type="button" class="schema-btn" title="查看将发送给服务端的表单 Schema" @click="openSchema">
        获取 Schema
      </button>
    </template>

    <WorkBench
      :left="designer.state.leftOpen && designer.state.mode === 'design'"
      :right="designer.state.rightOpen && designer.state.mode === 'design'"
      :left-width="248"
      :right-width="320"
    >
      <template #left>
        <ComponentShelf />
      </template>
      <FormCanvas />
      <template #right>
        <SideTabs v-model="tab" :items="tabItems">
          <FieldInspector v-if="tab === 'field'" />
          <FormInspector v-else />
        </SideTabs>
      </template>
    </WorkBench>

    <n-modal v-model:show="designer.state.showJson" preset="card" title="表单 Schema（保存载荷）" style="width: min(720px, 92vw)">
      <p class="schema-tip">以下 JSON 即设计完成后保存时发给服务端的数据结构（getSchema）。</p>
      <n-input type="textarea" :value="designer.jsonText" readonly :autosize="{ minRows: 16, maxRows: 24 }" />
      <template #footer>
        <div class="schema-footer">
          <span v-if="copyHint" class="copy-hint">{{ copyHint }}</span>
          <n-button type="primary" @click="copySchema">复制到剪贴板</n-button>
        </div>
      </template>
    </n-modal>
  </AppShell>
</template>

<style scoped>
.preview-switch,
.devices {
  display: flex;
  padding: 2px;
  border-radius: var(--radius-xs);
  background: var(--bg-muted);
}
.preview-switch button,
.devices button {
  height: 26px;
  padding: 0 10px;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--text-tertiary);
  font-size: 12px;
  transition: color 120ms var(--ease), background 120ms var(--ease);
}
.preview-switch button:hover:not(.on),
.devices button:hover:not(.on) {
  color: var(--text-secondary);
}
.preview-switch button.on,
.devices button.on {
  background: var(--bg-chrome);
  color: var(--accent);
  box-shadow: 0 1px 2px rgba(31, 35, 41, 0.06);
}
.sep {
  width: 1px;
  height: 16px;
  background: var(--line);
  margin: 0 4px;
}
.schema-btn {
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text-secondary);
  font-size: 12px;
}
.schema-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}
.schema-tip {
  margin: 0 0 10px;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.schema-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 10px;
}
.copy-hint {
  color: var(--accent);
  font-size: 12px;
}
</style>
