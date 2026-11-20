<script setup>
import { computed, inject, ref } from 'vue'
import { flowKey } from '@forge/designer-core'
import { participantLabel } from '../flowHelpers.js'
import { useFlowCatalog } from '../useFlowCatalog.js'
import {
  applyTokensToConfig,
  displayParticipantTokens,
  parseParticipants,
  tokensFromConfig,
} from '../participantExpr.js'
import ParticipantSettingModal from './ParticipantSettingModal.vue'

const flow = inject(flowKey)
const { users, roles, forms, orgs } = useFlowCatalog()
const showModal = ref(false)

const roleTitle = computed(() => participantLabel(flow.selected?.nodeType))

const formFields = computed(() => {
  const key = flow.selected?.config?.formKey || flow.model.settings.formKey
  const form = forms.value.find(item => item.formKey === key)
  return form?.fields || []
})

const chips = computed(() => {
  const tokens = tokensFromConfig(flow.selected?.config || {})
  return displayParticipantTokens(tokens, {
    users: users.value,
    roles: roles.value,
    orgs: orgs.value,
    fields: formFields.value,
  })
})

const expression = computed(() => {
  const c = flow.selected?.config || {}
  return c.assigneeSource || c.expression || ''
})

function openModal() {
  showModal.value = true
}

function removeChip(index) {
  flow.commitBefore()
  const tokens = tokensFromConfig(flow.selected.config)
  tokens.splice(index, 1)
  applyTokensToConfig(flow.selected.config, tokens)
}

function onConfirm(expr) {
  flow.commitBefore()
  const config = flow.selected.config
  applyTokensToConfig(config, parseParticipants(expr))
  if ('expression' in config)
    config.expression = expr
}
</script>

<template>
  <n-form v-if="flow.selected" label-placement="top" size="small" class="assignee">
    <n-form-item :label="roleTitle">
      <div class="chip-row" @click="openModal">
        <template v-if="chips.length">
          <span
            v-for="(text, i) in chips"
            :key="`${text}-${i}`"
            class="chip"
            @click.stop
          >
            {{ text }}
            <button type="button" class="chip-x" @click="removeChip(i)">×</button>
          </span>
        </template>
        <span v-else class="ph">点击设置</span>
        <button type="button" class="add-btn" title="添加参与者" @click.stop="openModal">+</button>
      </div>
    </n-form-item>

    <ParticipantSettingModal
      v-model:show="showModal"
      :expression="expression"
      :users="users"
      :roles="roles"
      :orgs="orgs"
      :form-fields="formFields"
      @confirm="onConfirm"
    />
  </n-form>
</template>

<style scoped>
.chip-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: 36px;
  padding: 4px 8px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}
.chip-row:hover {
  border-color: var(--accent, #2d7bff);
}
.ph {
  color: var(--text-tertiary, #9aa0a6);
  font-size: 13px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  max-width: 100%;
  padding: 2px 6px 2px 8px;
  border-radius: 4px;
  background: var(--accent-soft, #e8f1ff);
  color: var(--accent, #2d7bff);
  font-size: 12px;
  word-break: break-all;
}
.chip-x {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
  opacity: 0.7;
}
.add-btn {
  margin-left: auto;
  width: 22px;
  height: 22px;
  border: 1px dashed var(--line, #d0d3d9);
  border-radius: 4px;
  background: #fff;
  color: var(--text-secondary, #666);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}
.add-btn:hover {
  border-color: var(--accent, #2d7bff);
  color: var(--accent, #2d7bff);
}
</style>
