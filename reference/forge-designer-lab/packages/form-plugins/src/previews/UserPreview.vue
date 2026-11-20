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
const UserPicker = computed(() => runtime?.UserPicker || 'div')

const { key, locked, selectPlaceholder } = usePreviewFieldValue(props)
const isMultiUser = computed(() => key.value === 'userMulti' || (!!props.field.props?.multiple && key.value === 'userSelect'))

const pickerValue = ref(null)
const syncingFromStore = ref(false)

function emptyPickerValue() {
  return isMultiUser.value ? [] : null
}

function resetPickerValue() {
  const multi = isMultiUser.value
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
  () => [props.field.id, isMultiUser.value, props.field.props?.defaultValue, props.field.props?.defaultValueMode],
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

async function applyUserFillFromSelection(value) {
  const fillMap = props.field.props?.fillMap
  if (!fillMap || typeof fillMap !== 'object' || !designer?.applyUserFill)
    return
  const hasTarget = Object.values(fillMap).some(id => !!id)
  if (!hasTarget)
    return
  const users = await runtime?.dataSource?.listUsers?.() || []
  let user = null
  if (Array.isArray(value)) {
    const first = value[0]
    user = first ? users.find(u => String(u.id) === String(first)) : null
  }
  else if (value != null && value !== '') {
    user = users.find(u => String(u.id) === String(value)) || null
  }
  designer.applyUserFill(fillMap, user || null)
}

function onUserPickerUpdate(value) {
  if (!syncingFromStore.value)
    designer?.setPreviewValue?.(props.field.id, value)
  applyUserFillFromSelection(value)
}
</script>

<template>
  <component
    :is="UserPicker"
    v-if="runtime?.UserPicker"
    v-model="pickerValue"
    :multiple="isMultiUser"
    :disabled="locked"
    :placeholder="selectPlaceholder"
    :scope-ids="field.props?.selectScopeIds || null"
    @update:model-value="onUserPickerUpdate"
  />
  <n-select
    v-else
    v-model:value="pickerValue"
    :multiple="isMultiUser"
    :disabled="locked"
    :placeholder="selectPlaceholder"
    clearable
  />
</template>
