<script setup>
import { computed, inject, ref } from 'vue'
import { flowKey } from '@forge/designer-core'
import { useFlowCatalog } from '../useFlowCatalog.js'
import ApproverAssigneeForm from './ApproverAssigneeForm.vue'
import SubProcessDataMapModal from './SubProcessDataMapModal.vue'

const props = defineProps({
  pane: { type: String, default: 'basic' },
})

const flow = inject(flowKey)
const { forms, processes } = useFlowCatalog()
const showMap = ref(false)

const processOptions = computed(() => {
  const fromProc = (processes.value || []).map(p => ({
    label: p.modelName || p.modelKey,
    value: p.modelKey,
  }))
  if (fromProc.length)
    return fromProc
  return (forms.value || []).map(f => ({
    label: f.formName || f.formKey,
    value: f.formKey,
  }))
})

const parentFields = computed(() => {
  const key = flow.model.settings.formKey
  const form = forms.value.find(f => f.formKey === key)
  return form?.fields || []
})

const childFields = computed(() => {
  const code = flow.selected?.config?.schemaCode || flow.selected?.config?.calledElement
  const proc = (processes.value || []).find(p => p.modelKey === code)
  const formKey = proc?.formKey || code
  const form = forms.value.find(f => f.formKey === formKey)
  return form?.fields || []
})

const mapSummary = computed(() => {
  const maps = flow.selected?.config?.dataMaps || []
  if (!maps.length)
    return '未设置'
  return `已配置 ${maps.length} 条映射`
})

function onSchema(code) {
  flow.commitBefore()
  flow.selected.config.schemaCode = code || ''
  flow.selected.config.calledElement = code || ''
}

function onSync(value) {
  flow.commitBefore()
  flow.selected.config.sync = value
  flow.selected.config.waitFinish = value
}

function onMaps(maps) {
  flow.commitBefore()
  flow.selected.config.dataMaps = maps
}
</script>

<template>
  <div v-if="flow.selected" class="sub">
    <template v-if="pane === 'basic'">
      <n-form label-placement="top" size="small">
        <n-form-item label="选择已有流程">
          <n-select
            :value="flow.selected.config.schemaCode || flow.selected.config.calledElement || null"
            clearable
            placeholder="请选择目标流程"
            :options="processOptions"
            @update:value="onSchema"
          />
          <p class="tip">流转到此节点时，将自动创建子流程，子流程根据自身设置的规则流转</p>
        </n-form-item>
      </n-form>
      <ApproverAssigneeForm />
      <n-form label-placement="top" size="small">
        <n-form-item label="数据流转规则">
          <div class="map-row">
            <span class="map-summary">{{ mapSummary }}</span>
            <n-button size="small" type="primary" secondary @click="showMap = true">设置规则</n-button>
          </div>
          <p class="tip">父流程与子流程间的数据相互填充</p>
        </n-form-item>
      </n-form>
      <SubProcessDataMapModal
        v-model:show="showMap"
        :value="flow.selected.config.dataMaps || []"
        :parent-fields="parentFields"
        :child-fields="childFields"
        @confirm="onMaps"
      />
    </template>

    <template v-else>
      <n-form label-placement="top" size="small">
        <n-form-item label="节点流转规则">
          <n-select
            :value="flow.selected.config.sync ? 'true' : 'false'"
            :options="[
              { label: '子流程发起后，当前流程立即进入下一节点', value: 'false' },
              { label: '子流程结束后，当前流程才进入下一节点', value: 'true' },
            ]"
            @update:value="v => onSync(v === 'true')"
          />
        </n-form-item>
        <n-form-item label="子流程发起后自动提交">
          <n-radio-group v-model:value="flow.selected.config.finishStartActivity">
            <n-space>
              <n-radio :value="true">是</n-radio>
              <n-radio :value="false">否</n-radio>
            </n-space>
          </n-radio-group>
          <p class="tip">选「否」仅创建子流程表单；选「是」创建并自动提交进入子流程下一节点</p>
        </n-form-item>
      </n-form>
    </template>
  </div>
</template>

<style scoped>
.tip {
  margin: 6px 0 0;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.5;
}
.map-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}
.map-summary {
  color: var(--text-secondary);
  font-size: 13px;
}
</style>
