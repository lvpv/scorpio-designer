<script setup lang="ts">
/**
 * 条件公式编辑器（对齐氚云 docs/12 §4.5）：左栏字段/组织/角色 + 运算符 + 公式区
 */
import { computed, inject, ref, watch } from 'vue'
import { flowDesignerKey } from '../keys'

const props = defineProps<{
  open: boolean
  modelValue?: string
}>()
const emit = defineEmits<{
  'update:open': [v: boolean]
  confirm: [formula: string]
}>()

const ctx = inject(flowDesignerKey, null)
const tab = ref<'form' | 'org' | 'role'>('form')
const draft = ref('')

const formFields = computed(() => {
  const key = String(ctx?.schema.value.settings?.formKey || 'demo_form')
  const form = ctx?.catalog.forms.find((f) => f.formKey === key)
  const fields = form?.fields || []
  if (fields.length) return fields
  return [
    { code: 'Amount', name: '金额' },
    { code: 'Title', name: '标题' },
    { code: 'F0000032', name: '故障等级' },
  ]
})
const roles = computed(
  () =>
    ctx?.catalog.roles || [
      { id: 'dept_manager', name: '部门经理' },
      { id: 'hr', name: '人事' },
    ],
)
const orgs = computed(() => ctx?.catalog.orgs || [])
const ops = ['==', '!=', '>', '>=', '<', '<=', '&&', '||', '(', ')']

watch(
  () => props.open,
  (o) => {
    if (o) {
      draft.value = props.modelValue || ''
      tab.value = 'form'
    }
  },
)

function insert(token: string) {
  draft.value += token
}
function close() {
  emit('update:open', false)
}
function ok() {
  emit('confirm', draft.value)
  close()
}
</script>

<template>
  <div v-if="open" class="sd-modal" @click.self="close">
    <div class="sd-modal__card">
      <header>
        <strong>节点流转条件</strong>
        <button type="button" @click="close">×</button>
      </header>
      <p class="desc">符合以下条件时进入这条连接线下的节点</p>
      <div class="body">
        <aside>
          <div class="tabs">
            <button
              type="button"
              :class="{ on: tab === 'form' }"
              @click="tab = 'form'"
            >
              当前表单
            </button>
            <button
              type="button"
              :class="{ on: tab === 'org' }"
              @click="tab = 'org'"
            >
              组织
            </button>
            <button
              type="button"
              :class="{ on: tab === 'role' }"
              @click="tab = 'role'"
            >
              角色
            </button>
          </div>
          <div class="list">
            <template v-if="tab === 'form'">
              <button
                v-for="f in formFields"
                :key="f.code"
                type="button"
                @click="insert(`{${f.code}}`)"
              >
                {{ f.name }}
              </button>
            </template>
            <template v-else-if="tab === 'org'">
              <button type="button" @click="insert('{Originator}')">
                发起人
              </button>
              <button
                v-for="o in orgs"
                :key="o.id"
                type="button"
                @click="insert(`DEPT(${o.id})`)"
              >
                {{ o.name }}
              </button>
            </template>
            <template v-else>
              <button
                v-for="r in roles"
                :key="r.id"
                type="button"
                @click="insert(`ROLE(${r.roleKey || r.id})`)"
              >
                {{ r.name }}
              </button>
            </template>
          </div>
        </aside>
        <main>
          <div class="ops">
            <button
              v-for="op in ops"
              :key="op"
              type="button"
              @click="insert(` ${op} `)"
            >
              {{ op }}
            </button>
            <button type="button" @click="insert(' true ')">true</button>
            <button type="button" @click="insert(' false ')">false</button>
          </div>
          <textarea
            v-model="draft"
            rows="8"
            placeholder="例：{Amount} > 1000"
          />
        </main>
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
  width: min(720px, 94vw);
  background: var(--sd-color-bg, #fff);
  border-radius: 8px;
  overflow: hidden;
}
header,
footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e6eb;
}
footer {
  border-bottom: 0;
  border-top: 1px solid #e5e6eb;
  justify-content: flex-end;
  gap: 8px;
}
.desc {
  margin: 0;
  padding: 8px 16px;
  font-size: 12px;
  color: #8f959e;
  border-bottom: 1px solid #f0f0f0;
}
.body {
  display: grid;
  grid-template-columns: 200px 1fr;
  min-height: 280px;
}
aside {
  border-right: 1px solid #e5e6eb;
  display: flex;
  flex-direction: column;
}
.tabs {
  display: flex;
  border-bottom: 1px solid #e5e6eb;
}
.tabs button {
  flex: 1;
  height: 32px;
  border: none;
  background: transparent;
  font-size: 12px;
  color: #8f959e;
  cursor: pointer;
}
.tabs button.on {
  color: #2d7bff;
  box-shadow: inset 0 -2px 0 #2d7bff;
}
.list {
  flex: 1;
  overflow: auto;
  padding: 8px;
}
.list button {
  display: block;
  width: 100%;
  text-align: left;
  height: 30px;
  margin-bottom: 4px;
  border: 1px solid transparent;
  border-radius: 3px;
  background: transparent;
  cursor: pointer;
  font-size: 12px;
}
.list button:hover {
  background: #f2f3f5;
  border-color: #e5e6eb;
}
main {
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ops {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.ops button {
  height: 26px;
  padding: 0 8px;
  border: 1px solid #e5e6eb;
  border-radius: 3px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
  font-size: 12px;
}
textarea {
  flex: 1;
  width: 100%;
  box-sizing: border-box;
  padding: 8px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
  resize: none;
}
footer button,
header button {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  cursor: pointer;
}
footer button.primary {
  background: #2d7bff;
  border-color: #2d7bff;
  color: #fff;
}
header button {
  border: none;
  font-size: 18px;
}
</style>
