<script setup>
import { computed, inject } from 'vue'
import FieldTypeExtras from './FieldTypeExtras.vue'
import { designerKey } from '@forge/designer-core'
import './pickerShared.css'

const designer = inject(designerKey)

/** 布局类已迁独立 Inspector 面板；本表仅服务普通字段 */
const isSystem = computed(() =>
  ['seqNo', 'createdBy', 'owner', 'ownerDept', 'createdTime', 'modifiedTime'].includes(designer.selected?.componentKey),
)
const isPersonOrDept = computed(() =>
  ['userSelect', 'userMulti', 'orgTreeSelect', 'deptSelect', 'deptMulti', 'orgMulti'].includes(designer.selected?.componentKey),
)
const TYPE_TAG = {
  userSelect: '人员单选',
  userMulti: '人员多选',
  orgTreeSelect: '部门单选',
  deptSelect: '部门单选',
  deptMulti: '部门多选',
  orgMulti: '部门多选',
  input: '单行文本',
  textarea: '多行文本',
  number: '数字',
  select: '下拉框',
  date: '日期',
  daterange: '起止日期',
}
const typeTag = computed(() => {
  const key = designer.selected?.componentKey
  return TYPE_TAG[key] || designer.selectedSpec?.label || key || ''
})
const hideCommonTips = computed(() =>
  ['description', 'button', 'signature', 'fileUpload', 'imageUpload'].includes(designer.selected?.componentKey),
)
const hideDefaultValue = computed(() =>
  isSystem.value
  || isPersonOrDept.value
  || ['formula', 'summary', 'seqNo', 'aiOcr', 'extension', 'location'].includes(designer.selected?.componentKey),
)
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false" class="basic">
    <n-form-item label="控件编码">
      <n-input :value="designer.selected.fieldBinding.fieldCode || designer.selected.id" disabled />
    </n-form-item>
    <n-form-item>
      <template #label>
        <span>控件名称</span>
        <span v-if="typeTag" class="insp-type-tag">{{ typeTag }}</span>
      </template>
      <n-input v-model:value="designer.selected.label" />
    </n-form-item>
    <template v-if="!hideCommonTips">
      <n-form-item label="副标题">
        <n-input v-model:value="designer.selected.props.subtitle" placeholder="显示在标题下方" />
      </n-form-item>
      <n-form-item v-if="isPersonOrDept" label="控件定义">
        <n-input
          v-model:value="designer.selected.props.definition"
          type="textarea"
          :rows="2"
          placeholder="补充控件说明，便于协作理解"
        />
      </n-form-item>
      <n-form-item v-if="!isPersonOrDept" label="悬浮提示">
        <n-input v-model:value="designer.selected.props.tooltip" placeholder="鼠标悬停提示" />
      </n-form-item>
      <n-form-item v-if="!isSystem && !isPersonOrDept" label="输入框提示">
        <n-input v-model:value="designer.selected.props.placeholder" placeholder="请输入" />
      </n-form-item>
      <n-form-item v-if="!hideDefaultValue" label="默认值 / 计算公式">
        <n-input v-model:value="designer.selected.props.defaultValue" type="textarea" :rows="2" />
      </n-form-item>
    </template>

    <template v-if="isPersonOrDept">
      <n-form-item label="隐藏条件">
        <p class="insp-hint">当满足以下条件时此控件隐藏</p>
        <n-input v-model:value="designer.selected.visibility.when" placeholder="">
          <template #suffix>
            <button type="button" class="pk-slot__plus" title="添加条件" @click.stop>+</button>
          </template>
        </n-input>
      </n-form-item>
    </template>

    <FieldTypeExtras />

    <n-form-item v-if="!isPersonOrDept" label="隐藏条件">
      <n-input
        v-model:value="designer.selected.visibility.when"
        type="textarea"
        :rows="2"
        placeholder='当满足条件时隐藏，如 {leaveType} == "annual"'
      />
    </n-form-item>
    <div class="switches">
      <label><span>必填</span><n-switch v-model:value="designer.selected.required" size="small" /></label>
      <label><span>唯一</span><n-switch v-model:value="designer.selected.validation.unique" size="small" /></label>
      <label><span>只读</span><n-switch v-model:value="designer.selected.readonly" size="small" /></label>
      <label><span>隐藏</span><n-switch v-model:value="designer.selected.visibility.hidden" size="small" /></label>
    </div>
  </n-form>
</template>

<style scoped>
.basic { padding: 0; }
</style>
