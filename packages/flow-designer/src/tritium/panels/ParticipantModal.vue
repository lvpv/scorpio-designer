<script setup lang="ts">
/**
 * 参与者设置 · 五 Tab（对齐 lab / 氚云 docs/12 §5.3）
 * 部门 / 人员 / 角色 / 人员部门控件 / 通过函数查找
 */
import { computed, inject, ref, watch } from 'vue'
import {
  displayParticipantTokens,
  parseParticipants,
  serializeParticipants,
  tokenKey,
  type ParticipantToken,
} from '../participantExpr'
import {
  avatarLetter,
  buildOrgTree,
  collectOrgSubtreeIds,
} from '../orgUtils'
import { flowDesignerKey } from '../keys'
import OrgTreeView from '../OrgTreeView.vue'

type Org = { id: string; name: string; parentId?: string }
type User = { id: string; name: string; orgId?: string }
type Role = { id: string; name: string; roleKey?: string }
type Field = { fieldCode: string; label: string; componentKey?: string }

const props = defineProps<{
  open: boolean
  modelValue?: string
  users?: User[]
  roles?: Role[]
  orgs?: Org[]
  fields?: Field[]
}>()

const emit = defineEmits<{
  'update:open': [v: boolean]
  confirm: [expr: string]
}>()

const TABS = [
  { key: 'dept', label: '部门' },
  { key: 'user', label: '人员' },
  { key: 'role', label: '角色' },
  { key: 'field', label: '人员部门控件' },
  { key: 'fn', label: '通过函数查找' },
] as const

const ctx = inject(flowDesignerKey, null)
const OrgTree = computed(() => ctx?.OrgTree || OrgTreeView)

const tab = ref<(typeof TABS)[number]['key']>('dept')
const draft = ref<ParticipantToken[]>([])
const keyword = ref('')
const selectedOrgId = ref('')
const expandedKeys = ref<string[]>([])
const fnKind = ref<'manager' | 'levelManager' | 'searchRole' | ''>('')
const fnTarget = ref('{Originator}')
const fnLevel = ref(1)
const fnRoleUserId = ref('')

watch(
  () => props.open,
  (open) => {
    if (!open) return
    draft.value = parseParticipants(props.modelValue || '')
    tab.value = 'dept'
    keyword.value = ''
    fnKind.value = ''
    const root = (props.orgs || []).find((o) => !o.parentId)
    selectedOrgId.value = root?.id || props.orgs?.[0]?.id || ''
    expandedKeys.value = selectedOrgId.value ? [selectedOrgId.value] : []
  },
)

const treeData = computed(() => buildOrgTree(props.orgs || []))

const deptTree = computed(() => {
  if (tab.value === 'dept' && keyword.value.trim()) {
    return buildOrgTree(filteredOrgs.value)
  }
  return treeData.value
})

const checkedDeptIds = computed(() =>
  draft.value.filter((t) => t.type === 'dept').map((t) => String(t.id)),
)

function onDeptChecked(keys: string[]) {
  const orgMap = new Map((props.orgs || []).map((o) => [o.id, o]))
  const keep = draft.value.filter((t) => t.type !== 'dept')
  const depts = keys
    .map((id) => orgMap.get(id))
    .filter(Boolean)
    .map((org) => ({
      type: 'dept' as const,
      id: String(org!.id),
      label: org!.name,
    }))
  draft.value = [...keep, ...depts]
}

function onTreeSelect(keys: string[]) {
  selectedOrgId.value = keys[0] || ''
}

const chipLabels = computed(() =>
  displayParticipantTokens(draft.value, {
    users: props.users,
    roles: props.roles,
    orgs: props.orgs,
    fields: participantFields.value,
  }),
)

const participantFields = computed(() => {
  const builtIn: Field[] = [
    { fieldCode: 'Originator', label: '发起人', componentKey: 'originator' },
    { fieldCode: 'OwnerId', label: '拥有者', componentKey: 'userSelect' },
  ]
  const fromForm = (props.fields || []).filter((f) => {
    const key = f.componentKey || ''
    return (
      ['userSelect', 'userMulti', 'deptSelect', 'deptMulti', 'originator'].includes(
        key,
      ) || /人员|部门|发起人|拥有者/.test(f.label || '')
    )
  })
  const codes = new Set<string>()
  const out: Field[] = []
  for (const f of [...builtIn, ...fromForm]) {
    if (codes.has(f.fieldCode)) continue
    codes.add(f.fieldCode)
    out.push(f)
  }
  return out
})

const filteredOrgs = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = props.orgs || []
  if (!kw || tab.value !== 'dept') return list
  return list.filter((o) => String(o.name).toLowerCase().includes(kw))
})

const visibleUsers = computed(() => {
  let list = props.users || []
  if (selectedOrgId.value) {
    const ids = new Set(
      collectOrgSubtreeIds(props.orgs || [], selectedOrgId.value),
    )
    list = list.filter((u) => !u.orgId || ids.has(u.orgId))
  }
  const kw = keyword.value.trim().toLowerCase()
  if (kw && tab.value === 'user')
    list = list.filter((u) => String(u.name).toLowerCase().includes(kw))
  return list
})

const filteredRoles = computed(() => {
  const kw = keyword.value.trim().toLowerCase()
  const list = props.roles || []
  if (!kw || tab.value !== 'role') return list
  return list.filter((r) =>
    `${r.name} ${r.roleKey || r.id}`.toLowerCase().includes(kw),
  )
})

function hasToken(token: ParticipantToken) {
  const key = tokenKey(token)
  return draft.value.some((t) => tokenKey(t) === key)
}

function addToken(token: ParticipantToken) {
  if (hasToken(token)) return
  draft.value = [...draft.value, token]
}

function removeAt(index: number) {
  draft.value = draft.value.filter((_, i) => i !== index)
}

function toggleDept(org: Org) {
  const token: ParticipantToken = {
    type: 'dept',
    id: String(org.id),
    label: org.name,
  }
  if (hasToken(token)) {
    draft.value = draft.value.filter(
      (t) => !(t.type === 'dept' && String(t.id) === String(org.id)),
    )
    return
  }
  addToken(token)
}

function isDeptSelected(id: string) {
  return draft.value.some((t) => t.type === 'dept' && String(t.id) === String(id))
}

function toggleUser(user: User) {
  const token: ParticipantToken = {
    type: 'user',
    id: String(user.id),
    label: user.name,
  }
  if (hasToken(token)) {
    draft.value = draft.value.filter(
      (t) => !(t.type === 'user' && String(t.id) === String(user.id)),
    )
    return
  }
  addToken(token)
}

function isUserSelected(id: string) {
  return draft.value.some((t) => t.type === 'user' && String(t.id) === String(id))
}

function toggleRole(role: Role) {
  const code = role.roleKey || role.id
  const token: ParticipantToken = {
    type: 'role',
    code,
    label: role.name,
  }
  if (hasToken(token)) {
    draft.value = draft.value.filter(
      (t) => !(t.type === 'role' && t.code === code),
    )
    return
  }
  addToken(token)
}

function isRoleSelected(role: Role) {
  const code = role.roleKey || role.id
  return draft.value.some((t) => t.type === 'role' && t.code === code)
}

function pickField(field: Field) {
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

function isFieldSelected(field: Field) {
  if (field.fieldCode === 'Originator')
    return draft.value.some((t) => t.type === 'originator')
  return draft.value.some(
    (t) => t.type === 'field' && t.fieldCode === field.fieldCode,
  )
}

function openFn(kind: 'manager' | 'levelManager' | 'searchRole') {
  fnKind.value = kind
  fnTarget.value = '{Originator}'
  fnLevel.value = 1
  fnRoleUserId.value = props.users?.[0]?.id || ''
}

function confirmFn() {
  if (fnKind.value === 'manager') {
    addToken({
      type: 'manager',
      target: fnTarget.value,
      label: '经理函数',
    })
  } else if (fnKind.value === 'levelManager') {
    addToken({
      type: 'levelManager',
      target: fnTarget.value,
      level: Number(fnLevel.value) || 1,
      label: '逐层经理函数',
    })
  } else if (fnKind.value === 'searchRole') {
    const fieldCode =
      String(fnTarget.value || '').replace(/^\{|\}$/g, '') || 'Originator'
    if (!fnRoleUserId.value) return
    addToken({
      type: 'searchRole',
      fieldCode,
      roleUserId: String(fnRoleUserId.value),
      label: `角色查找(${fieldCode})`,
    })
  }
  fnKind.value = ''
}

const fnFieldOptions = computed(() =>
  participantFields.value.map((f) => ({
    label: f.label,
    value:
      f.fieldCode === 'Originator' ? '{Originator}' : `{${f.fieldCode}}`,
  })),
)

function close() {
  emit('update:open', false)
}

function ok() {
  emit('confirm', serializeParticipants(draft.value))
  close()
}
</script>

<template>
  <div v-if="open" class="sd-modal" @click.self="close">
    <div class="sd-modal__card" role="dialog" aria-label="参与者设置">
      <header>
        <strong>参与者设置</strong>
        <button type="button" @click="close">×</button>
      </header>
      <div class="ps">
        <div class="ps-result">
          <template v-if="chipLabels.length">
            <span
              v-for="(label, i) in chipLabels"
              :key="`${label}-${i}`"
              class="ps-tag"
            >
              {{ label }}
              <button type="button" class="ps-tag-x" @click="removeAt(i)">
                ×
              </button>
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
            @click="
              tab = item.key;
              keyword = '';
              fnKind = ''
            "
          >
            {{ item.label }}
          </button>
        </div>

        <div v-if="tab === 'dept'" class="ps-pane">
          <input
            v-model="keyword"
            class="ps-search"
            placeholder="搜索部门"
          />
          <div class="ps-scroll">
            <component
              :is="OrgTree"
              checkable
              :data="deptTree"
              :checked-keys="checkedDeptIds"
              :expanded-keys="expandedKeys"
              @update:checked-keys="onDeptChecked"
              @update:expanded-keys="(keys: string[]) => (expandedKeys = keys)"
            />
            <p v-if="!deptTree.length" class="ps-empty">
              暂无部门（宿主可注入 catalog.orgs / orgTree）
            </p>
          </div>
        </div>

        <div v-else-if="tab === 'user'" class="ps-pane ps-user">
          <input
            v-model="keyword"
            class="ps-search"
            placeholder="搜索人员"
          />
          <div class="ps-user-body">
            <div class="ps-tree">
              <component
                :is="OrgTree"
                :data="treeData"
                :selected-keys="selectedOrgId ? [selectedOrgId] : []"
                :expanded-keys="expandedKeys"
                @update:selected-keys="onTreeSelect"
                @update:expanded-keys="(keys: string[]) => (expandedKeys = keys)"
              />
              <p v-if="!treeData.length" class="ps-empty">暂无部门</p>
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
                <span class="box" :class="{ on: isUserSelected(user.id) }" />
                <span class="ps-avatar">{{ avatarLetter(user.name) }}</span>
                <span class="ps-user-name">{{ user.name }}</span>
              </button>
              <p v-if="!visibleUsers.length" class="ps-empty">暂无人员</p>
            </div>
          </div>
        </div>

        <div v-else-if="tab === 'role'" class="ps-pane">
          <input
            v-model="keyword"
            class="ps-search"
            placeholder="搜索角色"
          />
          <div class="ps-scroll">
            <button
              v-for="role in filteredRoles"
              :key="role.id || role.roleKey"
              type="button"
              class="ps-check-row"
              :class="{ 'is-on': isRoleSelected(role) }"
              @click="toggleRole(role)"
            >
              <span class="box" :class="{ on: isRoleSelected(role) }" />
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
              <span class="box" :class="{ on: isFieldSelected(field) }" />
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
                <p>
                  指定人员对应部门（或指定部门/角色成员所属部门）的所有经理
                </p>
              </div>
              <button type="button" class="mini" @click="openFn('manager')">
                添加
              </button>
            </div>
            <div class="ps-fn-card">
              <div>
                <strong>fx逐层经理函数</strong>
                <p>自所属部门向上逐层累加到指定层级的经理</p>
              </div>
              <button
                type="button"
                class="mini"
                @click="openFn('levelManager')"
              >
                添加
              </button>
            </div>
            <div class="ps-fn-card">
              <div>
                <strong>fx角色查找函数</strong>
                <p>
                  角色中与指定人员同部门层级最近成员；或属于指定部门/最近层级的成员
                </p>
              </div>
              <button
                type="button"
                class="mini"
                @click="openFn('searchRole')"
              >
                添加
              </button>
            </div>
          </div>
          <div v-else class="ps-fn-form">
            <label>{{
              fnKind === 'searchRole' ? '部门/人员字段' : '基准对象'
            }}</label>
            <select v-model="fnTarget">
              <option
                v-for="opt in fnFieldOptions"
                :key="opt.value"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
            <template v-if="fnKind === 'levelManager'">
              <label>向上层级数</label>
              <input v-model.number="fnLevel" type="number" min="1" max="10" />
            </template>
            <template v-if="fnKind === 'searchRole'">
              <label>角色成员（锚点用户）</label>
              <select v-model="fnRoleUserId">
                <option
                  v-for="u in users || []"
                  :key="u.id"
                  :value="u.id"
                >
                  {{ u.name }}
                </option>
              </select>
            </template>
            <div class="ps-fn-actions">
              <button type="button" @click="fnKind = ''">取消</button>
              <button type="button" class="primary" @click="confirmFn">
                确定
              </button>
            </div>
          </div>
        </div>
      </div>
      <footer>
        <button type="button" @click="close">取消</button>
        <button type="button" class="primary" @click="ok">确定</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.sd-modal {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  background: rgba(31, 35, 41, 0.45);
}
.sd-modal__card {
  width: min(640px, 94vw);
  background: var(--sd-color-bg, #fff);
  border-radius: 8px;
  box-shadow: 0 12px 40px rgba(31, 35, 41, 0.2);
  overflow: hidden;
}
header,
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e6eb;
}
footer {
  border-bottom: none;
  border-top: 1px solid #e5e6eb;
  justify-content: flex-end;
  gap: 8px;
}
header button {
  border: none;
  background: transparent;
  font-size: 18px;
  cursor: pointer;
}
.ps {
  display: flex;
  flex-direction: column;
  gap: 0;
  min-height: 420px;
  padding: 12px 16px 0;
}
.ps-result {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-height: 40px;
  padding: 8px 10px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: #fafbfc;
  margin-bottom: 12px;
}
.ps-ph {
  color: #9aa0a6;
  font-size: 13px;
  line-height: 24px;
}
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
  border-bottom: 1px solid #e5e6eb;
  margin-bottom: 10px;
  overflow-x: auto;
}
.ps-tab {
  flex: none;
  padding: 8px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: #666;
  font-size: 13px;
  cursor: pointer;
}
.ps-tab.is-active {
  color: #2d7bff;
  border-bottom-color: #2d7bff;
  font-weight: 560;
}
.ps-pane {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  min-height: 320px;
  margin-bottom: 12px;
}
.ps-search {
  max-width: 280px;
  height: 32px;
  padding: 0 10px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  font: inherit;
}
.ps-scroll {
  flex: 1;
  min-height: 280px;
  max-height: 320px;
  overflow: auto;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
}
.ps-user-body {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 0;
  flex: 1;
  min-height: 280px;
  max-height: 320px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  overflow: hidden;
}
.ps-tree {
  overflow: auto;
  border-right: 1px solid #e5e6eb;
  background: #fafbfc;
}
.ps-list {
  overflow: auto;
}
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
  color: #1f1f1f;
}
.ps-user-row:hover,
.ps-check-row:hover {
  background: #f7faff;
}
.ps-user-row.is-on,
.ps-check-row.is-on {
  background: #f0f7ff;
}
.box {
  flex: none;
  width: 14px;
  height: 14px;
  border: 1px solid #c9cdd4;
  border-radius: 3px;
  background: var(--sd-color-bg, #fff);
}
.box.on {
  border-color: #2d7bff;
  background: #2d7bff;
  box-shadow: inset 0 0 0 2px #fff;
}
.ps-avatar {
  flex: none;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  background: #2d7bff;
  color: #fff;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.ps-user-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ps-code {
  margin-left: auto;
  color: #9aa0a6;
  font-size: 11px;
}
.ps-empty {
  margin: 24px;
  text-align: center;
  color: #9aa0a6;
  font-size: 13px;
}
.ps-fn-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ps-fn-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
}
.ps-fn-card strong {
  font-size: 13px;
}
.ps-fn-card p {
  margin: 4px 0 0;
  color: #666;
  font-size: 12px;
  line-height: 1.5;
}
.mini {
  flex: none;
  height: 26px;
  padding: 0 10px;
  border: 1px solid #2d7bff;
  border-radius: 4px;
  background: #e8f1ff;
  color: #2d7bff;
  cursor: pointer;
  font-size: 12px;
}
.ps-fn-form label {
  display: block;
  margin: 0 0 4px;
  font-size: 12px;
  color: #646a73;
}
.ps-fn-form select,
.ps-fn-form input {
  width: 100%;
  height: 32px;
  margin-bottom: 12px;
  padding: 0 8px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  box-sizing: border-box;
  font: inherit;
}
.ps-fn-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 4px;
}
footer button,
.ps-fn-actions button {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
}
footer button.primary,
.ps-fn-actions button.primary {
  background: #2d7bff;
  border-color: #2d7bff;
  color: #fff;
}
</style>
