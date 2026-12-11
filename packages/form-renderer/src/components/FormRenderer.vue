<script setup lang="ts">
/**
 * 表单渲染器薄壳：绑定 schema，暴露小面 API。
 * 窄屏：强制标签顶部，并 provide compactLayout 给多列/子表。
 */
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  toRef,
  watch,
} from 'vue'
import type { FieldPlugin, FormSchema } from '@scorpio/designer-core'
import {
  COMPACT_LAYOUT_MAX_WIDTH,
  compactLayoutKey,
  fieldAdaptersKey,
  labelPositionVars,
  pluginRegistryKey,
  type FieldAdapters,
} from '@scorpio/designer-ui'
import { fieldCodesHiddenByCollapsedGroups } from '../composables/groupTitle'
import { useFormRenderer } from '../composables/useFormRenderer'
import RenderField from './RenderField.vue'

const props = withDefaults(
  defineProps<{
    schema: FormSchema
    modelValue?: Record<string, unknown>
    plugins?: FieldPlugin[]
    /** 宿主字段适配器（扫码/地图/上传/附件预览等） */
    fieldAdapters?: FieldAdapters
    /** 宿主弹窗自带确认时隐藏内置提交区 */
    showFooter?: boolean
  }>(),
  { showFooter: true },
)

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

const rootRef = ref<HTMLElement | null>(null)
const compactLayout = ref(false)
let rootResizeObserver: ResizeObserver | null = null

/** 分组标题折叠态（仅 UI，不落 schema） */
const collapsedGroupCodes = ref(new Set<string>())
const hiddenByCollapse = computed(() =>
  fieldCodesHiddenByCollapsedGroups(
    props.schema.fields,
    collapsedGroupCodes.value,
  ),
)

function isGroupCollapsed(code: string) {
  return collapsedGroupCodes.value.has(code)
}

function toggleGroupCollapse(code: string) {
  if (!code) return
  const next = new Set(collapsedGroupCodes.value)
  if (next.has(code)) next.delete(code)
  else next.add(code)
  collapsedGroupCodes.value = next
}

watch(
  () => props.schema.fields,
  () => {
    collapsedGroupCodes.value = new Set()
  },
)

provide(compactLayoutKey, compactLayout)
provide(pluginRegistryKey, registry)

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
  get getSystemValue() {
    return props.fieldAdapters?.getSystemValue
  },
  get pickDept() {
    return props.fieldAdapters?.pickDept
  },
  get listUsers() {
    return props.fieldAdapters?.listUsers
  },
  get listOrgs() {
    return props.fieldAdapters?.listOrgs
  },
  get getCurrentUserContext() {
    return props.fieldAdapters?.getCurrentUserContext
  },
  get getFormulaContext() {
    return (
      props.fieldAdapters?.getFormulaContext ??
      (() => {
        const vals = values.value
        const subTables: Record<string, Record<string, unknown>[]> = {}
        for (const [k, v] of Object.entries(vals)) {
          if (
            Array.isArray(v) &&
            v.every(
              (row) => row && typeof row === 'object' && !Array.isArray(row),
            )
          ) {
            subTables[k] = v as Record<string, unknown>[]
          }
        }
        return { values: vals, subTables }
      })
    )
  },
  setFormValues(patch) {
    if (props.fieldAdapters?.setFormValues) {
      props.fieldAdapters.setFormValues(patch)
      return
    }
    setValues(patch)
  },
  getFormFields() {
    return props.schema.fields
  },
  get pickRelatedRecord() {
    return props.fieldAdapters?.pickRelatedRecord
  },
  get resolveUserProfile() {
    return props.fieldAdapters?.resolveUserProfile
  },
} as FieldAdapters)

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

/** 选文件后对话框关闭会 focusout；条目仍是 uploading 时失焦校验会闪红字 */
function hasUploadingFiles(value: unknown): boolean {
  if (!Array.isArray(value)) return false
  return value.some(
    (item) =>
      item &&
      typeof item === 'object' &&
      String((item as Record<string, unknown>).status || '') === 'uploading',
  )
}

function onBlurField(code: string) {
  if (hasUploadingFiles(getValues()[code])) return
  validateField(code)
}

async function onSubmit() {
  const result = await validate()
  if (result.ok) emit('submit', getValues())
}

const shellStyle = computed(() => {
  const cfg = props.schema.config ?? {}
  const pad = cfg.padding ?? 12
  /* 窄屏左右略收 */
  const padY = pad
  const padX = compactLayout.value ? Math.min(pad, 8) : pad
  const gap = compactLayout.value ? Math.min(cfg.rowGap ?? 4, 8) : (cfg.rowGap ?? 4)
  const size = cfg.size ?? 'medium'
  const labelWidthPx = cfg.labelWidth ?? 100
  const controlH = size === 'small' ? '28px' : size === 'large' ? '36px' : '32px'
  const style: Record<string, string> = {
    gap: `${gap}px`,
    padding: `${padY}px ${padX}px`,
    '--sd-control-height': controlH,
    '--sd-label-width': `${labelWidthPx}px`,
    ...labelPositionVars(cfg.labelPosition ?? 'top', {
      labelWidthPx,
      controlHeight: controlH,
      forceTop: compactLayout.value,
    }),
  }
  return style
})

function bindRootResize(el: HTMLElement | null) {
  rootResizeObserver?.disconnect()
  rootResizeObserver = null
  if (!el || typeof ResizeObserver === 'undefined') {
    compactLayout.value = false
    return
  }
  const apply = (width: number) => {
    compactLayout.value = width > 0 && width <= COMPACT_LAYOUT_MAX_WIDTH
  }
  apply(el.getBoundingClientRect().width)
  rootResizeObserver = new ResizeObserver((entries) => {
    apply(entries[0]?.contentRect?.width ?? 0)
  })
  rootResizeObserver.observe(el)
}

watch(
  rootRef,
  (el) => bindRootResize(el),
  { flush: 'post', immediate: true },
)

onMounted(() => {
  if (rootRef.value) bindRootResize(rootRef.value)
})
onBeforeUnmount(() => {
  rootResizeObserver?.disconnect()
  rootResizeObserver = null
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
  <form
    ref="rootRef"
    class="sd-renderer"
    :class="{ 'is-compact': compactLayout }"
    :style="shellStyle"
    @submit.prevent="onSubmit"
  >
    <div class="sd-renderer__fields">
      <RenderField
        v-for="node in schema.fields"
        v-show="!hiddenByCollapse.has(node.code)"
        :key="node.code"
        :node="node"
        :registry="registry"
        :values="values"
        :hidden="hidden"
        :disabled="disabled"
        :errors="errors"
        :collapsed="
          node.type === 'groupTitle' && isGroupCollapsed(node.code)
        "
        @update:value="onUpdateValue"
        @blur-field="onBlurField"
        @toggle-collapse="toggleGroupCollapse(node.code)"
      />
    </div>
    <div v-if="showFooter" class="sd-renderer__footer">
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
}
.sd-renderer__fields {
  display: flex;
  flex-direction: column;
  gap: inherit;
}
.sd-renderer.is-compact :deep(.sd-column__body) {
  grid-template-columns: 1fr !important;
}
.sd-renderer.is-compact :deep(.control-form-layout) {
  flex-direction: column;
  align-items: stretch;
  gap: var(--sd-sheet-gap, 4px);
}
.sd-renderer__footer {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
.sd-renderer__submit,
.sd-renderer__reset {
  height: 32px;
  padding: 0 14px;
  border-radius: 4px;
  border: 1px solid var(--sd-color-border, #dee0e3);
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
  font-size: 13px;
}
.sd-renderer__submit {
  border-color: var(--sd-color-primary, #107fff);
  background: var(--sd-color-primary, #107fff);
  color: #fff;
}
</style>
