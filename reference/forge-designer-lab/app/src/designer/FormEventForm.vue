<script setup>
import { inject } from 'vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <n-form-item label="初始化">
      <n-input v-model:value="designer.schema.events.init" type="textarea" placeholder="表单打开时执行" :autosize="{ minRows: 3, maxRows: 6 }" />
    </n-form-item>
    <n-form-item label="提交">
      <n-input v-model:value="designer.schema.events.submit" type="textarea" placeholder="提交前执行" :autosize="{ minRows: 3, maxRows: 6 }" />
    </n-form-item>
  </n-form>
</template>
