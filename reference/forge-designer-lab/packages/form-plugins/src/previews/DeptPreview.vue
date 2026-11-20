<script setup>
import { computed, inject, ref, watch } from 'vue'
import { designerKey, formRuntimeKey } from '@forge/designer-core'
import { usePreviewFieldValue } from './usePreviewFieldValue'

const props = defineProps({
  field: { type: Object, required: true },
  designing: { type: Boolean, default: false },
  compact: { type: Boolean, default: false },
})

const designer = inject(designerKey, null)
const runtime = inject(formRuntimeKey, null)
const DeptPicker = computed(() => runtime?.DeptPicker || 'div')

const { key, locked, selectPlaceholder } = usePreviewFieldValue(props)
const isMultiOrg = computed(() =>
  key.value === 'deptMulti'
  || key.value === 'orgMulti'
  || (!!props.field.props?.multiple && (key.value === 'orgTreeSelect' || key.value === 'deptSelect')),
)

const pickerValue = ref(null)
const syncingFromStore = ref(false)

function emptyPickerValue() {
  return isMultiOrg.value ? [] : null
}

function resetPickerValue() {
  const multi = isMultiOrg.value
  const store = designer?.previewValues
  const fromStore = store ? store[props.field.id] : undefined
  if (fromStore !== undefined) {
    pickerValue.value = fromStore
    return
  }
  const mode = props.field.props?.defaultValueMode || 'fixed'
  const dv = props.field.props?.defaultValue
  if (mode === 'fixed' && dv != null && dv !== '') {
    pickerValue.value = multi
      ? (Array.isArray(dv) ? [...dv] : [dv])
      : (Array.isArray(dv) ? (dv[0] ?? null) : dv)
  }
  else {
    pickerValue.value = emptyPickerValue()
  }
  designer?.setPreviewValue?.(props.field.id, pickerValue.value)
}

watch(
  () => [props.field.id, isMultiOrg.value, props.field.props?.defaultValue, props.field.props?.defaultValueMode],
  () => { resetPickerValue() },
  { immediate: true },
)

watch(
  () => designer?.previewValues?.[props.field.id],
  (v) => {
    if (v === undefined)
      return
    const cur = pickerValue.value
    const same = Array.isArray(v) && Array.isArray(cur)
      ? v.length === cur.length && v.every((x, i) => String(x) === String(cur[i]))
      : String(v ?? '') === String(cur ?? '')
    if (same)
      return
    syncingFromStore.value = true
    pickerValue.value = v
    syncingFromStore.value = false
  },
)

watch(pickerValue, (v) => {
  if (!syncingFromStore.value)
    designer?.setPreviewValue?.(props.field.id, v)
})
</script>

<template>
  <component
    :is="DeptPicker"
    v-if="runtime?.DeptPicker"
    v-model="pickerValue"
    :multiple="isMultiOrg"
    :disabled="locked"
    :placeholder="selectPlaceholder"
    :scope-ids="field.props?.selectScopeIds || null"
  />
  <n-select
    v-else
    v-model:value="pickerValue"
    :multiple="isMultiOrg"
    :disabled="locked"
    :placeholder="selectPlaceholder"
    clearable
  />
</template>
