<script setup>
import { computed, inject } from 'vue'
import { designerKey } from '@forge/designer-core'

const designer = inject(designerKey)
const groupAlignOptions = [
  { label: '左对齐', value: 'left' },
  { label: '居中', value: 'center' },
  { label: '右对齐', value: 'right' },
]
const groupAlignment = computed({
  get: () => designer.selected?.props?.alignment || designer.selected?.style?.align || 'left',
  set: (value) => {
    designer.setProp('alignment', value)
    if (designer.selected?.style)
      designer.selected.style.align = value
  },
})
</script>

<template>
  <n-form v-if="designer.selected" label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="控件编码">
      <n-input :value="designer.selected.fieldBinding.fieldCode || designer.selected.id" disabled />
    </n-form-item>
    <n-form-item label="控件名称">
      <n-input v-model:value="designer.selected.label" />
    </n-form-item>
    <n-form-item label="标题对齐">
      <n-select v-model:value="groupAlignment" :options="groupAlignOptions" />
    </n-form-item>
  </n-form>
</template>
