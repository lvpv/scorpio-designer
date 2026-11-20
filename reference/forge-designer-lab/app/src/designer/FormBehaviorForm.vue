<script setup>
import { inject } from 'vue'
import { designerKey } from './designerContext'

const designer = inject(designerKey)
</script>

<template>
  <n-form label-placement="top" size="small" :show-feedback="false">
    <h2>草稿与提交</h2>
    <label class="switch"><span>本地草稿</span><n-switch v-model:value="designer.schema.behavior.draft" size="small" /></label>
    <label class="switch"><span>断网可提交</span><n-switch v-model:value="designer.schema.behavior.offlineSubmit" size="small" /></label>
    <h2>校验反馈</h2>
    <label class="switch"><span>显示校验信息</span><n-switch v-model:value="designer.schema.behavior.showFeedback" size="small" /></label>
    <n-form-item label="触发时机">
      <n-select
        v-model:value="designer.schema.behavior.validateTrigger"
        :options="[{ label: '失焦', value: 'blur' }, { label: '变更', value: 'change' }, { label: '提交', value: 'submit' }]"
      />
    </n-form-item>
    <h2>操作按钮</h2>
    <label class="switch"><span>显示提交</span><n-switch v-model:value="designer.schema.buttons.showSubmit" size="small" /></label>
    <n-form-item label="提交文案">
      <n-input v-model:value="designer.schema.buttons.submitText" />
    </n-form-item>
    <label class="switch"><span>显示取消</span><n-switch v-model:value="designer.schema.buttons.showCancel" size="small" /></label>
    <n-form-item label="取消文案">
      <n-input v-model:value="designer.schema.buttons.cancelText" />
    </n-form-item>
  </n-form>
</template>

<style scoped>
h2 { margin: 12px 0 8px; color: #6b7280; font-size: 12px; }
.switch { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; }
</style>
