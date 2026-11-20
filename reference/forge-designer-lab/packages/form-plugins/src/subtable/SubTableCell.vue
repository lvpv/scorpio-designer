<script setup>
/**
 * 子表运行态单元格 / 抽屉字段编辑器（受控）
 * 视觉对齐 GridCellPreview / 氚云 button-display
 */
import { computed, inject, ref, watch } from 'vue'
import { formRuntimeKey } from '@forge/designer-core'
import './subTableControl.css'

const props = defineProps({
  field: { type: Object, required: true },
  modelValue: { default: null },
  /** 表格窄槽：单选/复选收成下拉 */
  compact: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue'])

const formRuntime = inject(formRuntimeKey, {})
const Icon = computed(() => formRuntime?.Icon)
const UserPicker = computed(() => formRuntime?.UserPicker)
const DeptPicker = computed(() => formRuntime?.DeptPicker)
const dataSource = computed(() => formRuntime?.dataSource || {})

const key = computed(() => props.field?.componentKey || 'input')
const remoteOptions = ref([])

const staticOptions = computed(() => {
  const options = props.field?.props?.options
  if (!Array.isArray(options))
    return []
  return options.map(item => ({
    label: item.label ?? String(item.value ?? ''),
    value: item.value,
  }))
})

const fallbackOptions = [
  { label: '选项一', value: '1' },
  { label: '选项二', value: '2' },
  { label: '选项三', value: '3' },
]

const options = computed(() => {
  if (remoteOptions.value.length)
    return remoteOptions.value
  if (staticOptions.value.length)
    return staticOptions.value
  return fallbackOptions
})

/** 与 GridCellPreview 同一套占位文案 */
const placeholder = computed(() => {
  if (props.field?.props?.placeholder)
    return props.field.props.placeholder
  const k = key.value
  if (['date', 'createdTime', 'modifiedTime'].includes(k))
    return '年-月-日'
  if (k === 'datetime' || k === 'datetimerange')
    return '年-月-日 时:分'
  if (k === 'month')
    return '年-月'
  if (k === 'year')
    return '年'
  if (k === 'daterange')
    return '年-月-日'
  if (k === 'location')
    return '请选择'
  if (k === 'seqNo')
    return '自动生成'
  if (k === 'formula')
    return '公式计算结果'
  if (k === 'summary')
    return '汇总计算结果'
  const selectLike = [
    'select', 'dictSelect', 'customSelect', 'cascader', 'treeSelect',
    'radio', 'radioButton', 'checkbox',
    'userSelect', 'userMulti', 'orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti',
    'objectReference', 'recordSelector', 'transfer', 'regionTreeSelect', 'address',
  ]
  if (selectLike.includes(k))
    return props.compact ? '请选择' : `请选择${props.field?.label || ''}`
  return props.compact ? '请输入' : `请输入${props.field?.label || ''}`
})

const valueProxy = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

watch(
  () => [props.field?.componentKey, props.field?.props?.dictType, props.field?.dataSource?.dictType],
  loadOptions,
  { immediate: true },
)

async function loadOptions() {
  remoteOptions.value = []
  const componentKey = props.field?.componentKey
  if (componentKey === 'dictSelect') {
    const dictType = props.field.dataSource?.dictType || props.field.props?.dictType || ''
    remoteOptions.value = await dataSource.value.listDictItems?.(dictType) || []
    return
  }
  if (componentKey === 'userSelect' || componentKey === 'userMulti') {
    const users = await dataSource.value.listUsers?.() || []
    remoteOptions.value = users.map(item => ({ label: item.name, value: item.id }))
    return
  }
  if (['orgTreeSelect', 'deptSelect', 'deptMulti', 'ownerDept', 'orgMulti'].includes(componentKey)) {
    const orgs = await dataSource.value.listOrgs?.() || []
    remoteOptions.value = orgs.map(item => ({ label: item.name, value: item.id }))
    return
  }
  if (componentKey === 'regionTreeSelect' || componentKey === 'address') {
    const regions = await dataSource.value.listRegions?.() || []
    remoteOptions.value = regions.map(item => ({ label: item.name, value: item.code }))
  }
}

const dateType = computed(() => {
  const map = {
    date: 'date',
    datetime: 'datetime',
    daterange: 'daterange',
    datetimerange: 'datetimerange',
    month: 'month',
    year: 'year',
  }
  return map[key.value] || 'date'
})

const isMultiSelect = computed(() => ['checkbox', 'userMulti', 'deptMulti', 'orgMulti', 'transfer', 'recordSelector'].includes(key.value))
const isMultiUser = computed(() => key.value === 'userMulti')
const isMultiOrg = computed(() => key.value === 'deptMulti' || key.value === 'orgMulti')
</script>

<template>
  <div class="st-cell st-ctrl-scope" :class="{ compact }">
    <n-input
      v-if="key === 'input' || key === 'barcodeScanner'"
      v-model:value="valueProxy"
      size="small"
      :placeholder="placeholder"
      clearable
    />
    <n-input
      v-else-if="key === 'textarea'"
      v-model:value="valueProxy"
      size="small"
      :type="compact ? 'text' : 'textarea'"
      :placeholder="placeholder"
      :rows="compact ? undefined : (field.props?.rows || 3)"
      clearable
    />
    <n-input-number
      v-else-if="key === 'number' || key === 'money'"
      v-model:value="valueProxy"
      size="small"
      :placeholder="placeholder"
      :show-button="!compact && key === 'number'"
      :precision="key === 'money' ? (field.props?.precision ?? 2) : field.props?.precision"
      style="width: 100%"
    />
    <n-date-picker
      v-else-if="['date', 'datetime', 'daterange', 'datetimerange', 'month', 'year'].includes(key)"
      v-model:value="valueProxy"
      size="small"
      :type="dateType"
      :placeholder="placeholder"
      clearable
      style="width: 100%"
    />
    <n-switch
      v-else-if="key === 'switch'"
      v-model:value="valueProxy"
      size="small"
    />
    <n-radio-group
      v-else-if="!compact && (key === 'radio' || key === 'radioButton')"
      v-model:value="valueProxy"
      name="st-radio"
    >
      <n-space>
        <n-radio v-for="item in options" :key="String(item.value)" :value="item.value">
          {{ item.label }}
        </n-radio>
      </n-space>
    </n-radio-group>
    <n-checkbox-group
      v-else-if="!compact && key === 'checkbox'"
      v-model:value="valueProxy"
    >
      <n-space>
        <n-checkbox v-for="item in options" :key="String(item.value)" :value="item.value">
          {{ item.label }}
        </n-checkbox>
      </n-space>
    </n-checkbox-group>
    <component
      :is="UserPicker"
      v-else-if="UserPicker && (key === 'userSelect' || key === 'userMulti')"
      v-model="valueProxy"
      :multiple="isMultiUser"
      :placeholder="placeholder"
      :scope-ids="field.props?.selectScopeIds || null"
    />
    <component
      :is="DeptPicker"
      v-else-if="DeptPicker && ['orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti', 'ownerDept'].includes(key)"
      v-model="valueProxy"
      :multiple="isMultiOrg"
      :placeholder="placeholder"
      :scope-ids="field.props?.selectScopeIds || null"
    />
    <n-select
      v-else-if="[
        'select', 'dictSelect', 'customSelect', 'cascader', 'treeSelect',
        'radio', 'radioButton', 'checkbox',
        'objectReference', 'recordSelector', 'transfer', 'regionTreeSelect', 'address',
      ].includes(key)"
      v-model:value="valueProxy"
      size="small"
      :options="options"
      :placeholder="placeholder"
      :multiple="isMultiSelect"
      :consistent-menu-width="false"
      clearable
    />
    <n-input
      v-else-if="key === 'location'"
      v-model:value="valueProxy"
      size="small"
      :placeholder="placeholder"
      clearable
    >
      <template #suffix>
        <component :is="Icon" v-if="Icon" name="region" :size="14" class="st-cell__icon" />
      </template>
    </n-input>
    <div
      v-else-if="key === 'fileUpload' || key === 'imageUpload'"
      class="st-attach"
      :title="key === 'imageUpload' ? '上传图片' : '选择文件'"
    >
      <component :is="Icon" v-if="Icon" name="plus" :size="14" />
    </div>
    <div v-else-if="key === 'signature'" class="st-sign">
      <component :is="Icon" v-if="Icon" name="signature" :size="14" />
      <span>点击添加手写签名</span>
    </div>
    <n-input
      v-else
      v-model:value="valueProxy"
      size="small"
      :placeholder="placeholder"
      clearable
    />
  </div>
</template>

<style scoped>
.st-cell {
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
}
.st-cell__icon {
  color: var(--st-ctrl-icon, rgba(0, 0, 0, 0.45));
}
/* 氚云 form-photo.inGrid：32×32 虚线 plus */
.st-attach {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px dashed #dfdfdf;
  border-radius: 4px;
  background: #fff;
  color: rgba(0, 0, 0, 0.45);
  cursor: pointer;
  transition: border-color 0.15s, color 0.15s;
}
.st-attach:hover {
  border-color: #2970ff;
  color: #2970ff;
}
.st-sign {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  height: 32px;
  border: 1px dashed #dfdfdf;
  border-radius: 4px;
  background: #fff;
  color: #c7c7c7;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
}
</style>
