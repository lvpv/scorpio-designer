<script setup>
import { inject } from 'vue'
import '@/designer/inspectorForm.css'
import { flowKey } from '../flowContext'
import { useFlowCatalog } from '../useFlowCatalog'

const flow = inject(flowKey)
const { forms } = useFlowCatalog()

function setAutoApprove(on) {
  flow.commitBefore()
  flow.model.settings.autoApprovalMode = on ? 'adjacent' : 'none'
  flow.model.settings.skipWhenApproverIsOriginator = on
}

function touch() {
  flow.commitBefore()
}
</script>

<template>
  <div class="settings inspector-skin">
    <div class="inspector-skin__body">
      <p class="inspector-skin__section">基础信息</p>
      <n-form label-placement="top" size="small" @focusin="touch">
        <n-form-item label="流程名称">
          <n-input v-model:value="flow.model.name" placeholder="请输入流程名称" />
        </n-form-item>
        <n-form-item label="流程编码">
          <n-input v-model:value="flow.model.settings.modelKey" placeholder="流程唯一编码" />
        </n-form-item>
        <n-form-item label="分类">
          <n-input v-model:value="flow.model.settings.category" placeholder="可选" />
        </n-form-item>
        <n-form-item label="说明">
          <n-input
            v-model:value="flow.model.settings.description"
            type="textarea"
            :rows="2"
            placeholder="流程说明"
          />
        </n-form-item>
        <n-form-item label="绑定表单">
          <n-select
            v-model:value="flow.model.settings.formKey"
            clearable
            placeholder="选择绑定表单"
            :options="forms.map(item => ({ label: item.formName, value: item.formKey }))"
          />
        </n-form-item>
      </n-form>

      <p class="inspector-skin__section">流程规则</p>
      <div class="switch-list">
        <label class="switch-row">
          <span>同步钉钉待办</span>
          <n-switch v-model:value="flow.model.settings.syncDingTalkTodo" @update:value="touch" />
        </label>
        <label class="switch-row">
          <span>允许发起人撤回</span>
          <n-switch v-model:value="flow.model.settings.allowSubmitterWithdraw" @update:value="touch" />
        </label>
        <label class="switch-row">
          <span>重复审批人自动通过</span>
          <n-switch
            :value="flow.model.settings.autoApprovalMode !== 'none'"
            @update:value="setAutoApprove"
          />
        </label>
        <div class="ai-block">
          <label class="switch-row">
            <span>AI 审批建议</span>
            <n-switch v-model:value="flow.model.settings.aiApprovalSuggest" @update:value="touch" />
          </label>
          <template v-if="flow.model.settings.aiApprovalSuggest">
            <n-form label-placement="top" size="small" class="ai-form" @focusin="touch">
              <n-form-item label="输出要求">
                <n-select
                  v-model:value="flow.model.settings.aiApprovalOutputMode"
                  :options="[
                    { label: '使用系统默认', value: 'system' },
                    { label: '自定义', value: 'custom' },
                  ]"
                />
              </n-form-item>
              <n-form-item v-if="flow.model.settings.aiApprovalOutputMode === 'custom'" label="自定义要求">
                <n-input
                  v-model:value="flow.model.settings.aiApprovalOutputText"
                  type="textarea"
                  :rows="2"
                  placeholder="描述 AI 输出要求"
                />
              </n-form-item>
              <n-form-item label="触发方式">
                <n-select
                  v-model:value="flow.model.settings.aiApprovalTrigger"
                  :options="[
                    { label: '自动', value: 'auto' },
                    { label: '手动', value: 'manual' },
                  ]"
                />
              </n-form-item>
            </n-form>
          </template>
        </div>
      </div>

      <p class="inspector-skin__section">手写签名</p>
      <div class="switch-list">
        <label class="switch-row">
          <span>允许复用签名</span>
          <n-switch v-model:value="flow.model.settings.allowReuseSignature" @update:value="touch" />
        </label>
        <label class="switch-row">
          <span>允许上传签名</span>
          <n-switch v-model:value="flow.model.settings.allowUploadSignature" @update:value="touch" />
        </label>
      </div>
    </div>
  </div>
</template>

<style scoped>
.switch-list {
  display: flex;
  flex-direction: column;
  gap: 0;
  margin-bottom: 8px;
}
.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 36px;
  padding: 4px 0;
  font-size: 13px;
  color: var(--text);
  cursor: pointer;
}
.ai-block {
  margin-top: 4px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}
.ai-form {
  margin-top: 4px;
}
</style>
