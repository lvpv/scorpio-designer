<script setup lang="ts">
/**
 * 运行态单字段：按 Registry 渲染；布局节点递归子字段。
 * groupTitle 单独走折叠事件，不当 layout slot。
 */
import { computed } from 'vue'
import type { FormFieldNode, PluginRegistry } from '@scorpio/designer-core'
import { isLayoutType } from '../composables/defaults'

const props = defineProps<{
  node: FormFieldNode
  registry: PluginRegistry
  values: Record<string, unknown>
  hidden: Record<string, boolean>
  disabled: Record<string, boolean>
  errors: Record<string, string>
  collapsed?: boolean
}>()

const emit = defineEmits<{
  'update:value': [code: string, value: unknown]
  'blur-field': [code: string]
  'toggle-collapse': []
}>()

function emitBlurValidate() {
  if (layout.value || isGroupTitle.value) return
  queueMicrotask(() => emit('blur-field', props.node.code))
}

function onFocusOut(e: FocusEvent) {
  if (layout.value || isGroupTitle.value) return
  const root = e.currentTarget as HTMLElement
  const next = e.relatedTarget as Node | null
  if (next && root.contains(next)) return
  emitBlurValidate()
}

const plugin = computed(() => props.registry.get(props.node.type))
const Comp = computed(() => plugin.value?.component)
const isHidden = computed(() => Boolean(props.hidden[props.node.code]))
const isDisabled = computed(() => Boolean(props.disabled[props.node.code]))
const isGroupTitle = computed(() => props.node.type === 'groupTitle')
const layout = computed(() => isLayoutType(props.node.type))
/** 空布局容器运行态不占位 */
const show = computed(() => {
  if (isHidden.value) return false
  if (
    layout.value &&
    (props.node.type === 'column' || props.node.type === 'tabs') &&
    !props.node.children?.length
  ) {
    return false
  }
  return true
})

/** 页签：按当前激活 key 过滤子字段（layout.tabKey） */
function layoutChildren(slotProps?: { active?: string }): FormFieldNode[] {
  const kids = props.node.children || []
  if (props.node.type !== 'tabs') return kids
  const active = String(slotProps?.active || '')
  if (!active) return kids
  return kids.filter((child) => String(child.layout?.tabKey || '') === active)
}
</script>

<template>
  <div
    v-if="show"
    class="sd-render-field"
    :class="{ 'has-error': !!errors[node.code] }"
    @focusout="onFocusOut"
  >
    <component
      :is="Comp"
      v-if="Comp && layout"
      :node="node"
      :preview="false"
      v-slot="slotProps"
    >
      <RenderField
        v-for="child in layoutChildren(slotProps)"
        :key="child.code"
        :node="child"
        :registry="registry"
        :values="values"
        :hidden="hidden"
        :disabled="disabled"
        :errors="errors"
        @update:value="(c, v) => emit('update:value', c, v)"
        @blur-field="(c) => emit('blur-field', c)"
      />
    </component>

    <component
      :is="Comp"
      v-else-if="Comp && isGroupTitle"
      :node="node"
      :preview="false"
      :designing="false"
      :collapsed="collapsed"
      @toggle-collapse="emit('toggle-collapse')"
    />

    <component
      :is="Comp"
      v-else-if="Comp"
      :node="node"
      :model-value="values[node.code]"
      :disabled="isDisabled"
      :preview="false"
      @update:model-value="emit('update:value', node.code, $event)"
      @blur="emitBlurValidate"
    />

    <div v-else class="sd-render-field__missing">未知类型：{{ node.type }}</div>
    <p v-if="errors[node.code]" class="sd-render-field__error">{{ errors[node.code] }}</p>
  </div>
</template>

<style scoped>
.sd-render-field {
  margin-bottom: 12px;
}
.sd-render-field__error {
  margin: 4px 0 0;
  color: var(--sd-color-danger, #cf222e);
  font-size: 12px;
}
.sd-render-field__missing {
  color: var(--sd-color-danger, #cf222e);
  font-size: 12px;
}
</style>
