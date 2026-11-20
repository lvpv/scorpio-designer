<script setup>
import { inject } from 'vue'
import { flowKey } from '@forge/designer-core'

const flow = inject(flowKey)
</script>

<template>
  <n-form v-if="flow.selected" label-placement="top">
    <n-form-item label="逾期（天）">
      <n-input-number v-model:value="flow.selected.config.overdueDays" :min="0" placeholder="0 表示不限" />
    </n-form-item>
    <n-form-item label="提醒间隔（分钟）">
      <n-input-number v-model:value="flow.selected.config.remindInterval" :min="1" />
    </n-form-item>
  </n-form>
</template>
