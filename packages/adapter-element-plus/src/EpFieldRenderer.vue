<script setup lang="ts">
/**
 * 宿主侧：用 Element Plus 渲染单个 FormFieldNode（非布局容器）
 * 布局 / 子表请由宿主自行编排；本组件对 null 映射显示「未映射」提示
 */
import { computed } from 'vue'
import type { FormFieldNode } from '@scorpio/designer-core'
import {
  ElCascader,
  ElCheckbox,
  ElCheckboxGroup,
  ElColorPicker,
  ElDatePicker,
  ElInput,
  ElInputNumber,
  ElOption,
  ElRadio,
  ElRadioGroup,
  ElSelect,
  ElSwitch,
  ElTabs,
  ElUpload,
} from 'element-plus'
import {
  epComponentForType,
  epOptionsFromNode,
  mapFieldToEpProps,
  type EpComponentName,
} from './map'

const props = defineProps<{
  node: FormFieldNode
  modelValue?: unknown
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: unknown]
}>()

const epName = computed(() => epComponentForType(props.node.type))
const epProps = computed(() => {
  const mapped = mapFieldToEpProps(props.node)
  if (props.disabled) mapped.disabled = true
  return mapped
})
const options = computed(() => epOptionsFromNode(props.node))

const componentMap: Record<EpComponentName, unknown> = {
  ElInput,
  ElInputNumber,
  ElSelect,
  ElDatePicker,
  ElSwitch,
  ElRadioGroup,
  ElCheckboxGroup,
  ElCascader,
  ElUpload,
  ElTabs,
  ElColorPicker,
}

const Comp = computed(() => {
  const name = epName.value
  return name ? componentMap[name] : null
})

function onUpdate(v: unknown) {
  emit('update:modelValue', v)
}
</script>

<template>
  <div class="ep-field-renderer">
    <template v-if="Comp">
      <ElSelect
        v-if="epName === 'ElSelect'"
        :model-value="modelValue as any"
        v-bind="epProps"
        @update:model-value="onUpdate"
      >
        <ElOption
          v-for="opt in options"
          :key="String(opt.value)"
          :label="opt.label"
          :value="opt.value"
        />
      </ElSelect>
      <ElRadioGroup
        v-else-if="epName === 'ElRadioGroup'"
        :model-value="modelValue as any"
        v-bind="epProps"
        @update:model-value="onUpdate"
      >
        <ElRadio
          v-for="opt in options"
          :key="String(opt.value)"
          :value="opt.value"
        >
          {{ opt.label }}
        </ElRadio>
      </ElRadioGroup>
      <ElCheckboxGroup
        v-else-if="epName === 'ElCheckboxGroup'"
        :model-value="(modelValue as any) ?? []"
        v-bind="epProps"
        @update:model-value="onUpdate"
      >
        <ElCheckbox
          v-for="opt in options"
          :key="String(opt.value)"
          :label="opt.value"
        >
          {{ opt.label }}
        </ElCheckbox>
      </ElCheckboxGroup>
      <component
        :is="Comp"
        v-else
        :model-value="modelValue"
        v-bind="epProps"
        @update:model-value="onUpdate"
      />
    </template>
    <span v-else class="ep-field-renderer__unmapped">未映射: {{ node.type }}</span>
  </div>
</template>

<style scoped>
.ep-field-renderer__unmapped {
  color: var(--el-color-danger, #f56c6c);
  font-size: 12px;
}
</style>
