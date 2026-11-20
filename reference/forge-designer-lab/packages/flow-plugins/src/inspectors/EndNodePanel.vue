<script setup>
import { computed, inject } from 'vue'
import { flowKey, flowRuntimeKey } from '@forge/designer-core'
import ApproverPermissionForm from '../forms/ApproverPermissionForm.vue'

const flow = inject(flowKey)
const runtime = inject(flowRuntimeKey, null)
const node = computed(() => flow?.selected)
const Permission = computed(() => runtime?.ApproverPermissionForm || ApproverPermissionForm)
</script>

<template>
  <n-form v-if="node" label-placement="top" size="small">
    <n-form-item label="结束类型">
      <n-radio-group v-model:value="node.config.endType">
        <n-space>
          <n-radio value="normal">正常结束</n-radio>
          <n-radio value="terminate">终止流程</n-radio>
        </n-space>
      </n-radio-group>
    </n-form-item>
    <n-form-item label="功能按钮">
      <label class="inline-switch">
        <n-switch
          :value="node.config.actions?.submit !== false"
          size="small"
          @update:value="v => { flow.commitBefore(); node.config.actions ||= {}; node.config.actions.submit = v }"
        />
        <span>提交</span>
      </label>
    </n-form-item>
    <n-form-item label="通知发起人">
      <n-switch v-model:value="node.config.notifyOriginator" />
    </n-form-item>
  </n-form>
  <component :is="Permission" mode="task" />
</template>

<style scoped>
.inline-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}
</style>
