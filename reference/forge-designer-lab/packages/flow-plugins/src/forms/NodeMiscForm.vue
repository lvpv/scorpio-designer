<script setup>
import { computed, inject } from 'vue'
import { flowKey } from '@forge/designer-core'
import { outgoing } from '../flowHelpers.js'
import { useFlowCatalog } from '../useFlowCatalog.js'

const flow = inject(flowKey)
const { users, roles } = useFlowCatalog()
const edges = computed(() => flow.selected ? outgoing(flow.model, flow.selected.id) : [])
</script>

<template>
  <n-form v-if="flow.selected" label-placement="top" size="small">
    <template v-if="flow.selected.nodeType === 'carbonCopy'">
      <n-form-item label="接收来源">
        <n-select v-model:value="flow.selected.config.source" :options="[{ label: '指定人员', value: 'users' }, { label: '指定角色', value: 'roles' }, { label: '表达式', value: 'expression' }]" />
      </n-form-item>
      <n-form-item v-if="flow.selected.config.source === 'users'" label="人员">
        <n-select v-model:value="flow.selected.config.users" multiple :options="users.map(user => ({ label: user.name, value: user.id }))" />
      </n-form-item>
      <n-form-item v-if="flow.selected.config.source === 'roles'" label="角色">
        <n-select v-model:value="flow.selected.config.roles" multiple :options="roles.map(role => ({ label: role.name, value: role.roleKey }))" />
      </n-form-item>
      <n-form-item v-if="flow.selected.config.source === 'expression'" label="表达式">
        <n-input v-model:value="flow.selected.config.expression" />
      </n-form-item>
    </template>

    <template v-else-if="flow.selected.nodeType === 'end'">
      <n-form-item label="结束类型">
        <n-radio-group v-model:value="flow.selected.config.endType">
          <n-radio value="normal">正常结束</n-radio>
          <n-radio value="terminate">终止流程</n-radio>
        </n-radio-group>
      </n-form-item>
    </template>

    <template v-else-if="['condition', 'parallel', 'inclusive'].includes(flow.selected.nodeType)">
      <p class="hint">条件写在分支边上。默认分支不参与表达式判断。</p>
      <div v-for="edge in edges" :key="edge.id" class="edge">
        <n-input :value="edge.condition || ''" placeholder="${days > 3}" :disabled="edge.isDefault" @update:value="value => flow.updateEdge(edge.id, { condition: value })" />
        <n-switch :value="!!edge.isDefault" @update:value="value => flow.updateEdge(edge.id, { isDefault: value, condition: value ? '' : edge.condition })">
          <template #checked>默认</template>
          <template #unchecked>条件</template>
        </n-switch>
      </div>
    </template>

    <template v-else>
      <n-alert type="warning" :show-icon="false">
        服务、脚本、子流程、调用活动保留在设计器中，当前不能发布。服务端执行白名单未开放。
      </n-alert>
      <n-form-item label="实现">
        <n-input v-model:value="flow.selected.config.implementation" />
      </n-form-item>
    </template>
  </n-form>
</template>

<style scoped>
.hint {
  margin: 0 0 8px;
  color: #656d76;
  font-size: 12px;
}
.edge {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  margin-bottom: 8px;
  align-items: center;
}
</style>
