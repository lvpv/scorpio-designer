<script setup>
import { computed, inject } from 'vue'
import { flowKey, flowRuntimeKey } from '@forge/designer-core'

const flow = inject(flowKey)
const runtime = inject(flowRuntimeKey, null)
const node = computed(() => flow?.selected)
const participantLabel = (type) => runtime?.participantLabel?.(type) || '抄送人'
</script>

<template>
  <n-form v-if="node" label-placement="top" size="small">
    <n-form-item label="节点消息通知">
      <n-checkbox v-model:checked="node.config.notify">
        进入此节点时给{{ participantLabel('carbonCopy') }}发消息通知
      </n-checkbox>
      <n-select
        v-if="node.config.notify"
        v-model:value="node.config.notifyMode"
        class="mt"
        :options="[
          { label: '使用系统默认通知', value: 'system' },
          { label: '自定义通知', value: 'custom' },
        ]"
      />
      <p v-if="node.config.notify && node.config.notifyMode === 'system'" class="tip">
        默认消息为「{'{创建人}+的+{表单名称}抄送给您，请查阅'}」
      </p>
      <n-input
        v-if="node.config.notify && node.config.notifyMode === 'custom'"
        v-model:value="node.config.notifyTemplate"
        class="mt"
        type="textarea"
        :rows="2"
        placeholder="自定义通知内容"
      />
    </n-form-item>
  </n-form>
</template>

<style scoped>
.mt { margin-top: 8px; }
.tip {
  margin: 6px 0 0;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.6;
}
</style>
