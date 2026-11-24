<script setup lang="ts">
/**
 * 表单渲染器薄壳：绑定 schema，暴露小面 API。
 */
import { computed, provide, toRef, watch } from 'vue'
import type { FieldPlugin, FormSchema } from '@scorpio/core'
import { fieldAdaptersKey, type FieldAdapters } from '@scorpio/ui'
import { useFormRenderer } from '../composables/useFormRenderer'
import RenderField from './RenderField.vue'

const props = defineProps<{
  schema: FormSchema
  modelValue?: Record<string, unknown>
  plugins?: FieldPlugin[]
  /** 宿主字段适配器（扫码/地图/上传/附件预览等） */
  fieldAdapters?: FieldAdapters
}>()

provide(fieldAdaptersKey, {
  get scan() {
    return props.fieldAdapters?.scan
  },
  get voiceInput() {
    return props.fieldAdapters?.voiceInput
  },
  get pickLocation() {
    return props.fieldAdapters?.pickLocation
  },
  get upload() {
    return props.fieldAdapters?.upload
  },
  get previewFile() {
    return props.fieldAdapters?.previewFile
  },
  get disabledDate() {
    return props.fieldAdapters?.disabledDate
  },
} as FieldAdapters)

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
  validateField,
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
  /* 输入中清掉该字段错误，失焦再验 */
  if (errors.value[code]) {
    const next = { ...errors.value }
    delete next[code]
    errors.value = next
  }
}

function onBlurField(code: string) {
  validateField(code)
}

async function onSubmit() {
  const result = await validate()
  if (result.ok) emit('submit', getValues())
}

const shellStyle = computed(() => {
  const cfg = props.schema.config ?? {}
  const pad = cfg.padding ?? 12
  const gap = cfg.rowGap ?? 4
  const pos = cfg.labelPosition ?? 'top'
  const size = cfg.size ?? 'medium'
  const labelWidth = `${cfg.labelWidth ?? 100}px`
  const controlH = size === 'small' ? '28px' : size === 'large' ? '36px' : '32px'
  const style: Record<string, string> = {
    gap: `${gap}px`,
    '--sd-control-height': controlH,
    '--sd-label-width': labelWidth,
  }
  if (pad) style.padding = `${pad}px`
  if (pos === 'left') {
    style['--sd-label-position'] = 'row'
    style['--sd-label-align'] = 'center'
    style['--sd-label-box-width'] = labelWidth
    style['--sd-label-text-align'] = 'right'
    style['--sd-label-line-height'] = controlH
    style['--sd-label-pad'] = '0 12px 0 0'
  } else if (pos === 'right') {
    style['--sd-label-position'] = 'row-reverse'
    style['--sd-label-align'] = 'center'
    style['--sd-label-box-width'] = labelWidth
    style['--sd-label-text-align'] = 'left'
    style['--sd-label-line-height'] = controlH
    style['--sd-label-pad'] = '0 0 0 12px'
  } else {
    style['--sd-label-position'] = 'column'
    style['--sd-label-align'] = 'stretch'
    style['--sd-label-box-width'] = 'auto'
    style['--sd-label-text-align'] = 'start'
    style['--sd-label-line-height'] = '1.4'
    style['--sd-label-pad'] = '0 0 6px'
  }
  return style
})

defineExpose({
  getValues,
  setValues,
  validate,
  validateField,
  reset,
  setDisabled,
  setHidden,
  registerPlugin,
})
</script>

<template>
  <form class="sd-renderer" :style="shellStyle" @submit.prevent="onSubmit">
    <div class="sd-renderer__fields">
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
        @blur-field="onBlurField"
      />
    </div>
    <div class="sd-renderer__footer">
      <button type="submit" class="sd-renderer__submit">提交校验</button>
      <button type="button" class="sd-renderer__reset" @click="reset()">重置</button>
    </div>
  </form>
</template>

<style scoped>
.sd-renderer {
  display: flex;
  flex-direction: column;
  font-family: var(--sd-font-family, system-ui);
  color: var(--sd-color-fg, #1f2328);
}
.sd-renderer__fields {
  display: flex;
  flex-direction: column;
  gap: inherit;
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
