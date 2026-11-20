<script setup>
import { inject } from 'vue'
import { flowKey } from '@forge/designer-core'

const flow = inject(flowKey)
</script>

<template>
  <n-form v-if="flow.selected" label-placement="top" size="small">
    <n-form-item label="审批方式">
      <n-select
        v-model:value="flow.selected.config.multiInstanceType"
        :options="[
          { label: '单人', value: 'none' },
          { label: '会签（并行）', value: 'parallel' },
          { label: '依次审批', value: 'sequential' },
        ]"
      />
    </n-form-item>
    <template v-if="flow.selected.config.multiInstanceType !== 'none'">
      <n-form-item label="完成条件">
        <n-select
          v-model:value="flow.selected.config.completionCondition"
          :options="[
            { label: '全部通过', value: 'all' },
            { label: '或签（一人通过）', value: 'any' },
            { label: '按比例', value: 'ratio' },
          ]"
        />
      </n-form-item>
      <n-form-item v-if="flow.selected.config.completionCondition === 'ratio'" label="通过比例 (%)">
        <n-slider v-model:value="flow.selected.config.passRate" :min="1" :max="100" />
      </n-form-item>
    </template>
  </n-form>
</template>
