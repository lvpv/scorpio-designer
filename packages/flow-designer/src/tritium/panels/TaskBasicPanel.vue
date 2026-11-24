<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { flowDesignerKey } from '../keys'
import { participantLabel } from '../defaults'
import {
  displayParticipantTokens,
  parseParticipants,
} from '../participantExpr'
import ParticipantModal from './ParticipantModal.vue'
import PermissionMatrix from './PermissionMatrix.vue'

const props = defineProps<{ mode?: 'task' | 'approve' }>()
const ctx = inject(flowDesignerKey)!
const node = computed(() => ctx.selectedNode.value)
const cfg = computed(() => (node.value?.props || {}) as Record<string, unknown>)
const title = computed(() =>
  node.value ? participantLabel(node.value.type) : '参与者',
)
const showModal = ref(false)
const expr = computed(() =>
  String(cfg.value.assigneeSource || cfg.value.assignee || ''),
)

const formFields = computed(() => {
  const key =
    String(cfg.value.formKey || '') ||
    String(ctx.schema.value.settings?.formKey || '')
  const form = ctx.catalog.forms.find((f) => f.formKey === key)
  return (form?.fields || []).map((f) => ({
    fieldCode: f.code,
    label: f.name,
  }))
})

const chips = computed(() =>
  displayParticipantTokens(parseParticipants(expr.value), {
    users: ctx.catalog.users,
    roles: ctx.catalog.roles,
    orgs: ctx.catalog.orgs,
    fields: formFields.value,
  }),
)

function setProp(key: string, value: unknown) {
  if (!node.value) return
  ctx.patchNodeProps(node.value.id, { [key]: value }, { commit: true })
}

function setName(v: string) {
  if (!node.value) return
  ctx.commitBefore()
  ctx.patchNode(node.value.id, { name: v })
}

function onConfirm(next: string) {
  setProp('assigneeSource', next)
  setProp('assignee', next)
}

function removeChip(i: number) {
  const tokens = parseParticipants(expr.value)
  tokens.splice(i, 1)
  const next = tokens
    .map((t) => {
      if (t.type === 'originator') return '{Originator}'
      if (t.type === 'field') return `{${t.fieldCode}}`
      if (t.type === 'user') return `u(${t.id})`
      if (t.type === 'role') return `ROLE(${t.code})`
      if (t.type === 'dept') return `DEPT(${t.id})`
      if (t.type === 'manager') return `MANAGER(${t.target})`
      if (t.type === 'levelManager')
        return `LEVELMANAGER(${t.target},${t.level})`
      if (t.type === 'searchRole')
        return `SEARCHROLE({${t.fieldCode}},u(${t.roleUserId}))`
      return t.code || ''
    })
    .filter(Boolean)
    .join(';')
  onConfirm(next)
}
</script>

<template>
  <div v-if="node" class="sd-flow-panel">
    <label>节点名称</label>
    <input
      :value="node.name"
      @change="setName(($event.target as HTMLInputElement).value)"
    />

    <label>{{ title }}</label>
    <div class="chip-row" @click="showModal = true">
      <template v-if="chips.length">
        <span v-for="(c, i) in chips" :key="`${c}-${i}`" class="chip" @click.stop>
          {{ c }}
          <button type="button" class="chip-x" @click="removeChip(i)">×</button>
        </span>
      </template>
      <span v-else class="ph">点击设置</span>
      <button
        type="button"
        class="add-btn"
        title="添加参与者"
        @click.stop="showModal = true"
      >
        +
      </button>
    </div>

    <PermissionMatrix mode="task" />

    <ParticipantModal
      :open="showModal"
      :model-value="expr"
      :roles="ctx.catalog.roles"
      :users="ctx.catalog.users"
      :orgs="ctx.catalog.orgs"
      :fields="formFields"
      @update:open="showModal = $event"
      @confirm="onConfirm"
    />
  </div>
</template>

<style scoped>
.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  width: 100%;
  min-height: 36px;
  margin-bottom: 12px;
  padding: 4px 8px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  cursor: pointer;
  background: var(--sd-color-bg, #fff);
  box-sizing: border-box;
}
.chip-row:hover {
  border-color: #2d7bff;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  max-width: 100%;
  padding: 2px 6px 2px 8px;
  border-radius: 4px;
  background: #e8f1ff;
  color: #2d7bff;
  font-size: 12px;
}
.chip-x {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
  opacity: 0.7;
}
.ph {
  color: #9aa0a6;
  font-size: 13px;
}
.add-btn {
  margin-left: auto;
  width: 22px;
  height: 22px;
  border: 1px dashed #c9cdd4;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
  color: #8f959e;
}
</style>
