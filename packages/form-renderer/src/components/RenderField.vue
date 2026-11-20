<script setup lang="ts">
/**
 * 运行态单字段：按 Registry 渲染；布局节点递归子字段。
 */
import { computed } from 'vue'
import type { FormFieldNode, PluginRegistry } from '@scorpio/core'
import { isLayoutType } from '../composables/defaults'

const props = defineProps<{
  node: FormFieldNode
  registry: PluginRegistry
  values: Record<string, unknown>
  hidden: Record<string, boolean>
  disabled: Record<string, boolean>
  errors: Record<string, string>
}>()

const emit = defineEmits<{
  'update:value': [code: string, value: unknown]
}>()

const plugin = computed(() => props.registry.get(props.node.type))
const Comp = computed(() => plugin.value?.component)
const isHidden = computed(() => Boolean(props.hidden[props.node.code]))
const isDisabled = computed(() => Boolean(props.disabled[props.node.code]))
const layout = computed(() => isLayoutType(props.node.type))
</script>

<template>
  <div v-if="!isHidden" class="sd-render-field" :class="{ 'has-error': !!errors[node.code] }">
    <component
      :is="Comp"
      v-if="Comp && layout"
      :node="node"
      :preview="false"
    >
      <RenderField
        v-for="child in node.children || []"
        :key="child.code"
        :node="child"
        :registry="registry"
        :values="values"
        :hidden="hidden"
        :disabled="disabled"
        :errors="errors"
        @update:value="(c, v) => emit('update:value', c, v)"
      />
    </component>

    <component
      :is="Comp"
      v-else-if="Comp"
      :node="node"
      :model-value="values[node.code]"
      :disabled="isDisabled"
      :preview="false"
      @update:model-value="emit('update:value', node.code, $event)"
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
