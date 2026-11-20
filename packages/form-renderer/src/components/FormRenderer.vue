<script setup lang="ts">
/**
 * 表单渲染器薄壳：绑定 schema，暴露小面 API。
 */
import { toRef, watch } from 'vue'
import type { FieldPlugin, FormSchema } from '@scorpio/core'
import { useFormRenderer } from '../composables/useFormRenderer'
import RenderField from './RenderField.vue'

const props = defineProps<{
  schema: FormSchema
  modelValue?: Record<string, unknown>
  plugins?: FieldPlugin[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, unknown>]
  submit: [value: Record<string, unknown>]
}>()

const {
  values,
  errors,
  hidden,
  disabled,
  registry,
  getValues,
  setValues,
  validate,
  reset,
  setDisabled,
  setHidden,
  registerPlugin,
} = useFormRenderer({
  schema: toRef(props, 'schema'),
  modelValue: props.modelValue,
  plugins: props.plugins,
})

watch(
  values,
  (v) => emit('update:modelValue', { ...v }),
  { deep: true },
)

function onUpdateValue(code: string, value: unknown) {
  setValues({ [code]: value })
}

async function onSubmit() {
  const result = await validate()
  if (result.ok) emit('submit', getValues())
}

defineExpose({
  getValues,
  setValues,
  validate,
  reset,
  setDisabled,
  setHidden,
  registerPlugin,
})
</script>

<template>
  <form class="sd-renderer" @submit.prevent="onSubmit">
    <RenderField
      v-for="node in schema.fields"
      :key="node.code"
      :node="node"
      :registry="registry"
      :values="values"
      :hidden="hidden"
      :disabled="disabled"
      :errors="errors"
      @update:value="onUpdateValue"
    />
    <div class="sd-renderer__footer">
      <button type="submit" class="sd-renderer__submit">提交校验</button>
      <button type="button" class="sd-renderer__reset" @click="reset()">重置</button>
    </div>
  </form>
</template>

<style scoped>
.sd-renderer {
  font-family: var(--sd-font-family, system-ui);
  color: var(--sd-color-fg, #1f2328);
}
.sd-renderer__footer {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
.sd-renderer__submit,
.sd-renderer__reset {
  border-radius: 6px;
  padding: 6px 12px;
  font: inherit;
  cursor: pointer;
}
.sd-renderer__submit {
  border: 1px solid var(--sd-color-primary, #0969da);
  background: var(--sd-color-primary, #0969da);
  color: #fff;
}
.sd-renderer__reset {
  border: 1px solid var(--sd-color-border, #d0d7de);
  background: #fff;
}
</style>
