<script setup>
/**
 * 参与者设置 · 五 Tab（docs/12 §5.3）
 * 部门 / 人员 / 角色 / 人员部门控件 / 通过函数查找
 */
import { computed, inject, ref, watch } from 'vue'
import { flowRuntimeKey } from '@forge/designer-core'
import { avatarLetter, buildOrgTree, collectOrgSubtreeIds } from '../orgUtils.js'
import {
  displayParticipantTokens,
  parseParticipants,
  serializeParticipants,
} from '../participantExpr.js'

const runtime = inject(flowRuntimeKey, null)
const OrgTree = computed(() => runtime?.OrgTree || 'div')

const props = defineProps({
  show: { type: Boolean, default: false },
  expression: { type: String, default: '' },
  users: { type: Array, default: () => [] },
  roles: { type: Array, default: () => [] },
  orgs: { type: Array, default: () => [] },
  /** { fieldCode, label, componentKey? }[] */
  formFields: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:show', 'confirm'])

const TABS = [
  { key: 'dept', label: '部门' },
  { key: 'user', label: '人员' },
  { key: 'role', label: '角色' },
  { key: 'field', label: '人员部门控件' },
  { key: 'fn', label: '通过函数查找' },
]

const tab = ref('dept')
const draft = ref([])
const keyword = ref('')
const expandedKeys = ref([])
const selectedOrgId = ref('')
const fnKind = ref('') // manager | levelManager | searchRole | ''
const fnTarget = ref('{Originator}')
const fnLevel = ref(1)
const fnRoleUserId = ref('')

watch(() => props.show, (open) => {
  if (!open)
    return
  draft.value = parseParticipants(props.expression)
  tab.value = 'dept'
  keyword.value = ''
  fnKind.value = ''
  const root = (props.orgs || []).find(o => !o.parentId)
  selectedOrgId.value = root?.id || props.orgs?.[0]?.id || ''
  expandedKeys.value = selectedOrgId.value ? [selectedOrgId.value] : []
})

const treeData = computed(() => buildOrgTree(props.orgs || []))

const filteredOrgs = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  if (!kw || tab.value !== 'dept')
    return props.orgs || []
  return (props.orgs || []).filter(o => String(o.name).toLowerCase().includes(kw))
})

const deptTree = computed(() => {
  if (tab.value === 'dept' && keyword.value.trim())
    return buildOrgTree(filteredOrgs.value)
  return treeData.value
})

const checkedDeptIds = computed(() => draft.value.filter(t => t.type === 'dept').map(t => String(t.id)))

const visibleUsers = computed(() => {
  let list = props.users || []
  if (selectedOrgId.value) {
    const ids = new Set(collectOrgSubtreeIds(props.orgs || [], selectedOrgId.value))
    list = list.filter(u => ids.has(u.orgId))
  }
  const kw = keyword.value.trim().toLowerCase()
  if (kw && tab.value === 'user')
    list = list.filter(u => String(u.name).toLowerCase().includes(kw))
  return list
})

const filteredRoles = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = props.roles || []
  if (!kw || tab.value !== 'role')
    return list
  return list.filter(r => `${r.name} ${r.roleKey}`.toLowerCase().includes(kw))
})

const participantFields = computed(() => {
  const builtIn = [
    { fieldCode: 'Originator', label: '发起人', componentKey: 'originator' },
    { fieldCode: 'OwnerId', label: '拥有者', componentKey: 'userSelect' },
  ]
  const fromForm = (props.formFields || []).filter((f) => {
    const key = f.componentKey || ''
    return ['userSelect', 'userMulti', 'deptSelect', 'deptMulti', 'originator'].includes(key)
      || /人员|部门|发起人|拥有者/.test(f.label || '')
  })
  const codes = new Set()
  const out = []
  for (const f of [...builtIn, ...fromForm]) {
    if (codes.has(f.fieldCode))
      continue
    codes.add(f.fieldCode)
    out.push(f)
  }
  return out
})

const chipLabels = computed(() => displayParticipantTokens(draft.value, {
  users: props.users,
  roles: props.roles,
  orgs: props.orgs,
  fields: participantFields.value,
}))

const fnFieldOptions = computed(() => participantFields.value.map(f => ({
  label: f.label,
  value: f.fieldCode === 'Originator' ? '{Originator}' : `{${f.fieldCode}}`,
})))

const fnUserOptions = computed(() => (props.users || []).map(u => ({
  label: u.name,
  value: u.id,
})))

function tokenKey(t) {
  if (t.type === 'originator')
    return 'originator'
  if (t.type === 'field')
    return `field:${t.fieldCode}`
  if (t.type === 'user')
    return `user:${t.id}`
  if (t.type === 'role')
    return `role:${t.code}`
  if (t.type === 'dept')
    return `dept:${t.id}`
  if (t.type === 'manager')
    return `manager:${t.target}`
  if (t.type === 'levelManager')
    return `levelManager:${t.target}:${t.level}`
  if (t.type === 'searchRole')
    return `searchRole:${t.fieldCode}:${t.roleUserId}`
  return `raw:${t.code}`
}

function hasToken(token) {
  const key = tokenKey(token)
  return draft.value.some(t => tokenKey(t) === key)
}

function addToken(token) {
  if (hasToken(token))
    return
  draft.value = [...draft.value, token]
}

function removeAt(index) {
  draft.value = draft.value.filter((_, i) => i !== index)
}

function onDeptChecked(keys) {
  const set = new Set((keys || []).map(String))
  const keep = draft.value.filter(t => t.type !== 'dept')
  const added = [...set].map((id) => {
    const org = (props.orgs || []).find(o => String(o.id) === id)
    return { type: 'dept', id, label: org?.name || id }
  })
  draft.value = [...keep, ...added]
}

function toggleUser(user) {
  const token = { type: 'user', id: String(user.id), label: user.name }
  if (hasToken(token)) {
    draft.value = draft.value.filter(t => !(t.type === 'user' && String(t.id) === String(user.id)))
    return
  }
  addToken(token)
}

function isUserSelected(id) {
  return draft.value.some(t => t.type === 'user' && String(t.id) === String(id))
}

function toggleRole(role) {
  const token = { type: 'role', code: role.roleKey, label: role.name }
  if (hasToken(token)) {
    draft.value = draft.value.filter(t => !(t.type === 'role' && t.code === role.roleKey))
    return
  }
  addToken(token)
}

function isRoleSelected(roleKey) {
  return draft.value.some(t => t.type === 'role' && t.code === roleKey)
}

function pickField(field) {
  if (field.fieldCode === 'Originator') {
    addToken({ type: 'originator', code: 'Originator', label: '发起人' })
    return
  }
  addToken({
    type: 'field',
    fieldCode: field.fieldCode,
    code: field.fieldCode,
    label: field.label,
  })
}

function isFieldSelected(field) {
  if (field.fieldCode === 'Originator')
    return draft.value.some(t => t.type === 'originator')
  return draft.value.some(t => t.type === 'field' && t.fieldCode === field.fieldCode)
}

function openFn(kind) {
  fnKind.value = kind
  fnTarget.value = '{Originator}'
  fnLevel.value = 1
  fnRoleUserId.value = props.users?.[0]?.id || ''
}

function confirmFn() {
  if (fnKind.value === 'manager') {
    addToken({ type: 'manager', target: fnTarget.value, label: '经理函数' })
  }
  else if (fnKind.value === 'levelManager') {
    addToken({
      type: 'levelManager',
      target: fnTarget.value,
      level: Number(fnLevel.value) || 1,
      label: '逐层经理函数',
    })
  }
  else if (fnKind.value === 'searchRole') {
    const fieldCode = String(fnTarget.value || '').replace(/^\{|\}$/g, '') || 'Originator'
    if (!fnRoleUserId.value)
      return
    addToken({
      type: 'searchRole',
      fieldCode,
      roleUserId: String(fnRoleUserId.value),
      label: `角色查找(${fieldCode})`,
    })
  }
  fnKind.value = ''
}

function close() {
  emit('update:show', false)
}

function confirm() {
  emit('confirm', serializeParticipants(draft.value))
  emit('update:show', false)
}

function onTreeSelect(keys) {
  const key = keys?.[0]
  if (key)
    selectedOrgId.value = String(key)
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    title="参与者设置"
    style="width: 640px"
    :mask-closable="false"
    @update:show="v => !v && close()"
  >
    <div class="ps">
      <div class="ps-result">
        <template v-if="chipLabels.length">
          <span
            v-for="(label, i) in chipLabels"
            :key="`${label}-${i}`"
            class="ps-tag"
          >
            {{ label }}
            <button type="button" class="ps-tag-x" @click="removeAt(i)">×</button>
          </span>
        </template>
        <span v-else class="ps-ph">请从下方选择内容</span>
      </div>

      <div class="ps-tabs">
        <button
          v-for="item in TABS"
          :key="item.key"
          type="button"
          class="ps-tab"
          :class="{ 'is-active': tab === item.key }"
          @click="tab = item.key; keyword = ''; fnKind = ''"
        >
          {{ item.label }}
        </button>
      </div>

      <div v-if="tab === 'dept'" class="ps-pane">
        <n-input v-model:value="keyword" clearable placeholder="搜索部门" size="small" class="ps-search" />
        <div class="ps-scroll">
          <component
            :is="OrgTree"
            v-if="runtime?.OrgTree"
            checkable
            :data="deptTree"
            :checked-keys="checkedDeptIds"
            :expanded-keys="expandedKeys"
            @update:checked-keys="onDeptChecked"
            @update:expanded-keys="keys => (expandedKeys = keys)"
          />
        </div>
      </div>

      <div v-else-if="tab === 'user'" class="ps-pane ps-user">
        <n-input v-model:value="keyword" clearable placeholder="搜索人员" size="small" class="ps-search" />
        <div class="ps-user-body">
          <div class="ps-tree">
            <component
              :is="OrgTree"
              v-if="runtime?.OrgTree"
              :data="treeData"
              :selected-keys="selectedOrgId ? [selectedOrgId] : []"
              :expanded-keys="expandedKeys"
              @update:selected-keys="onTreeSelect"
              @update:expanded-keys="keys => (expandedKeys = keys)"
            />
          </div>
          <div class="ps-list">
            <button
              v-for="user in visibleUsers"
              :key="user.id"
              type="button"
              class="ps-user-row"
              :class="{ 'is-on': isUserSelected(user.id) }"
              @click="toggleUser(user)"
            >
              <n-checkbox :checked="isUserSelected(user.id)" @click.prevent />
              <span
                class="ps-avatar"
                :style="{ background: user.avatarColor || 'var(--accent)' }"
              >
                <img v-if="user.avatar" :src="user.avatar" alt="">
                <template v-else>{{ avatarLetter(user.name) }}</template>
              </span>
              <span class="ps-user-name">{{ user.name }}</span>
            </button>
            <p v-if="!visibleUsers.length" class="ps-empty">暂无人员</p>
          </div>
        </div>
      </div>

      <div v-else-if="tab === 'role'" class="ps-pane">
        <n-input v-model:value="keyword" clearable placeholder="搜索角色" size="small" class="ps-search" />
        <div class="ps-scroll">
          <button
            v-for="role in filteredRoles"
            :key="role.id || role.roleKey"
            type="button"
            class="ps-check-row"
            :class="{ 'is-on': isRoleSelected(role.roleKey) }"
            @click="toggleRole(role)"
          >
            <n-checkbox :checked="isRoleSelected(role.roleKey)" @click.prevent />
            <span>{{ role.name }}</span>
          </button>
          <p v-if="!filteredRoles.length" class="ps-empty">暂无角色</p>
        </div>
      </div>

      <div v-else-if="tab === 'field'" class="ps-pane">
        <div class="ps-scroll">
          <button
            v-for="field in participantFields"
            :key="field.fieldCode"
            type="button"
            class="ps-check-row"
            :class="{ 'is-on': isFieldSelected(field) }"
            @click="pickField(field)"
          >
            <n-checkbox :checked="isFieldSelected(field)" @click.prevent />
            <span>{{ field.label }}</span>
            <span class="ps-code">{{ field.fieldCode }}</span>
          </button>
        </div>
      </div>

      <div v-else class="ps-pane ps-fn">
        <div v-if="!fnKind" class="ps-fn-list">
          <div class="ps-fn-card">
            <div>
              <strong>fx经理函数</strong>
              <p>指定人员对应部门（或指定部门/角色成员所属部门）的所有经理</p>
            </div>
            <n-button size="tiny" type="primary" secondary @click="openFn('manager')">添加</n-button>
          </div>
          <div class="ps-fn-card">
            <div>
              <strong>fx逐层经理函数</strong>
              <p>自所属部门向上逐层累加到指定层级的经理</p>
            </div>
            <n-button size="tiny" type="primary" secondary @click="openFn('levelManager')">添加</n-button>
          </div>
          <div class="ps-fn-card">
            <div>
              <strong>fx角色查找函数</strong>
              <p>角色中与指定人员同部门层级最近成员；或属于指定部门/最近层级的成员</p>
            </div>
            <n-button size="tiny" type="primary" secondary @click="openFn('searchRole')">添加</n-button>
          </div>
        </div>
        <div v-else class="ps-fn-form">
          <n-form label-placement="top" size="small">
            <n-form-item :label="fnKind === 'searchRole' ? '部门/人员字段' : '基准对象'">
              <n-select v-model:value="fnTarget" :options="fnFieldOptions" />
            </n-form-item>
            <n-form-item v-if="fnKind === 'levelManager'" label="向上层级数">
              <n-input-number v-model:value="fnLevel" :min="1" :max="10" />
            </n-form-item>
            <n-form-item v-if="fnKind === 'searchRole'" label="角色成员（锚点用户）">
              <n-select v-model:value="fnRoleUserId" filterable :options="fnUserOptions" />
            </n-form-item>
          </n-form>
          <div class="ps-fn-actions">
            <n-button size="small" @click="fnKind = ''">取消</n-button>
            <n-button size="small" type="primary" @click="confirmFn">确定</n-button>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="ps-footer">
        <n-button @click="close">取消</n-button>
        <n-button type="primary" @click="confirm">确定</n-button>
      </div>
    </template>
  </n-modal>
</template>

<style scoped>
.ps { display: flex; flex-direction: column; gap: 0; min-height: 420px; }
.ps-result {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 40px;
  padding: 8px 10px;
  border: 1px solid var(--line, #e5e6eb);
  border-radius: 4px;
  background: #fafbfc;
  margin-bottom: 12px;
}
.ps-ph { color: var(--text-tertiary, #9aa0a6); font-size: 13px; line-height: 24px; }
.ps-tag {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 4px;
  background: #e8f1ff;
  color: #2d7bff;
  font-size: 12px;
}
.ps-tag-x {
  border: 0;
  background: transparent;
  color: inherit;
  cursor: pointer;
  padding: 0 2px;
  line-height: 1;
  opacity: 0.7;
}
.ps-tabs {
  display: flex;
  gap: 0;
  border-bottom: 1px solid var(--line, #e5e6eb);
  margin-bottom: 10px;
}
.ps-tab {
  flex: none;
  padding: 8px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary, #666);
  font-size: 13px;
  cursor: pointer;
}
.ps-tab.is-active {
  color: #2d7bff;
  border-bottom-color: #2d7bff;
  font-weight: 560;
}
.ps-pane { display: flex; flex-direction: column; gap: 8px; flex: 1; min-height: 320px; }
.ps-search { max-width: 280px; }
.ps-scroll {
  flex: 1;
  min-height: 280px;
  max-height: 320px;
  overflow: auto;
  border: 1px solid var(--line, #e5e6eb);
  border-radius: 4px;
}
.ps-user-body {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 0;
  flex: 1;
  min-height: 280px;
  max-height: 320px;
  border: 1px solid var(--line, #e5e6eb);
  border-radius: 4px;
  overflow: hidden;
}
.ps-tree {
  overflow: auto;
  border-right: 1px solid var(--line, #e5e6eb);
  background: #fafbfc;
}
.ps-list { overflow: auto; }
.ps-user-row,
.ps-check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 6px 10px;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
  font-size: 13px;
  color: var(--text, #1f1f1f);
}
.ps-user-row:hover,
.ps-check-row:hover { background: #f7faff; }
.ps-user-row.is-on,
.ps-check-row.is-on { background: #f0f7ff; }
.ps-avatar {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  overflow: hidden;
  color: #fff;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ps-avatar img { width: 100%; height: 100%; object-fit: cover; }
.ps-user-name { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ps-code {
  margin-left: auto;
  color: var(--text-tertiary, #9aa0a6);
  font-size: 11px;
}
.ps-empty {
  margin: 24px;
  text-align: center;
  color: var(--text-tertiary);
  font-size: 13px;
}
.ps-fn-list { display: flex; flex-direction: column; gap: 10px; }
.ps-fn-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid var(--line, #e5e6eb);
  border-radius: 4px;
  background: #fff;
}
.ps-fn-card strong { font-size: 13px; }
.ps-fn-card p {
  margin: 4px 0 0;
  color: var(--text-secondary, #666);
  font-size: 12px;
  line-height: 1.5;
}
.ps-fn-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 12px;
}
.ps-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
