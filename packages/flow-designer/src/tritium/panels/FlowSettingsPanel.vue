<script setup lang="ts">
import { computed, inject } from 'vue'
import { SdCheckbox, SdSelectControl } from '@scorpio/designer-ui'
import { flowDesignerKey } from '../keys'

const ctx = inject(flowDesignerKey)!

const settings = computed(() => ctx.schema.value.settings || {})

function set(key: string, value: unknown) {
  ctx.patchSettings({ [key]: value }, { commit: true })
}
</script>

<template>
  <div class="sd-flow-panel">
    <label>流程编码 / ModelKey</label>
    <input
      :value="String(settings.modelKey || '')"
      @change="set('modelKey', ($event.target as HTMLInputElement).value)"
    />
    <label>分类</label>
    <input
      :value="String(settings.category || '')"
      @change="set('category', ($event.target as HTMLInputElement).value)"
    />
    <label>描述</label>
    <textarea
      rows="2"
      :value="String(settings.description || '')"
      @change="set('description', ($event.target as HTMLTextAreaElement).value)"
    />
    <label>关联表单 FormKey</label>
    <input
      :value="String(settings.formKey || '')"
      @change="set('formKey', ($event.target as HTMLInputElement).value)"
    />

    <div class="sd-flow-panel__row">
      <span>允许发起人撤回</span>
      <SdCheckbox
        :model-value="Boolean(settings.allowSubmitterWithdraw)"
        @update:model-value="set('allowSubmitterWithdraw', $event)"
      />
    </div>
    <div class="sd-flow-panel__row">
      <span>审批人是发起人时跳过</span>
      <SdCheckbox
        :model-value="Boolean(settings.skipWhenApproverIsOriginator)"
        @update:model-value="set('skipWhenApproverIsOriginator', $event)"
      />
    </div>
    <div class="sd-flow-panel__row">
      <span>重复审批人自动通过</span>
      <SdCheckbox
        :model-value="settings.autoApprovalMode === 'adjacent'"
        @update:model-value="
          set('autoApprovalMode', $event ? 'adjacent' : 'none')
        "
      />
    </div>
    <div class="sd-flow-panel__row">
      <span>允许复用手写签名</span>
      <SdCheckbox
        :model-value="Boolean(settings.allowReuseSignature)"
        @update:model-value="set('allowReuseSignature', $event)"
      />
    </div>
    <div class="sd-flow-panel__row">
      <span>允许上传签名</span>
      <SdCheckbox
        :model-value="Boolean(settings.allowUploadSignature)"
        @update:model-value="set('allowUploadSignature', $event)"
      />
    </div>
    <div class="sd-flow-panel__row">
      <span>AI 审批建议</span>
      <SdCheckbox
        :model-value="Boolean(settings.aiApprovalSuggest)"
        @update:model-value="set('aiApprovalSuggest', $event)"
      />
    </div>
    <template v-if="settings.aiApprovalSuggest">
      <label>AI 输出模式</label>
      <SdSelectControl
        size="sm"
        :model-value="String(settings.aiApprovalOutputMode || 'system')"
        @update:model-value="set('aiApprovalOutputMode', $event)"
      >
        <option value="system">系统</option>
        <option value="custom">自定义</option>
      </SdSelectControl>
      <template v-if="settings.aiApprovalOutputMode === 'custom'">
        <label>自定义输出文案</label>
        <textarea
          rows="3"
          :value="String(settings.aiApprovalOutputText || '')"
          placeholder="审批建议展示文案"
          @change="
            set(
              'aiApprovalOutputText',
              ($event.target as HTMLTextAreaElement).value,
            )
          "
        />
      </template>
      <label>触发方式</label>
      <SdSelectControl
        size="sm"
        :model-value="String(settings.aiApprovalTrigger || 'auto')"
        @update:model-value="set('aiApprovalTrigger', $event)"
      >
        <option value="auto">自动</option>
        <option value="manual">手动</option>
      </SdSelectControl>
    </template>
  </div>
</template>

<style scoped>
.sd-flow-panel :deep(.sd-select-control) {
  margin-bottom: 12px;
}
</style>
