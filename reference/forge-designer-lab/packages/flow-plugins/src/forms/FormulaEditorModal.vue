<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import {
  FORMULA_FUNCTIONS,
  FORMULA_OPS,
  displayToFormula,
  formulaToDisplay,
  insertToken,
} from '../formulaFields.js'

const props = defineProps({
  show: { type: Boolean, default: false },
  formula: { type: String, default: '' },
  catalog: { type: Object, required: true },
  orgs: { type: Array, default: () => [] },
  roles: { type: Array, default: () => [] },
})

const emit = defineEmits(['update:show', 'confirm'])

const tab = ref('form')
const draft = ref('')
const textareaRef = ref(null)
const showFx = ref(false)

watch(() => props.show, (open) => {
  if (open) {
    draft.value = formulaToDisplay(props.formula || '', props.catalog)
    tab.value = 'form'
    showFx.value = false
    nextTick(() => textareaRef.value?.focus?.())
  }
})

const orgRoots = computed(() => {
  const list = props.orgs || []
  const byParent = new Map()
  for (const o of list) {
    const pid = o.parentId || ''
    if (!byParent.has(pid))
      byParent.set(pid, [])
    byParent.get(pid).push(o)
  }
  function walk(parentId, depth = 0) {
    return (byParent.get(parentId) || []).map(o => ({
      ...o,
      depth,
      children: walk(o.id, depth + 1),
    }))
  }
  const roots = walk('')
  if (roots.length)
    return roots
  return walk(null)
})

function flatOrgs(nodes, out = []) {
  for (const n of nodes) {
    out.push(n)
    if (n.children?.length)
      flatOrgs(n.children, out)
  }
  return out
}

const flatOrgList = computed(() => flatOrgs(orgRoots.value))

function close() {
  emit('update:show', false)
}

function confirm() {
  const stored = displayToFormula(draft.value.trim(), props.catalog)
  emit('confirm', stored)
  emit('update:show', false)
}

function caret() {
  const el = textareaRef.value?.textareaElRef || textareaRef.value?.$el?.querySelector?.('textarea')
  return el?.selectionStart ?? draft.value.length
}

function setCaret(pos) {
  nextTick(() => {
    const el = textareaRef.value?.textareaElRef || textareaRef.value?.$el?.querySelector?.('textarea')
    if (!el)
      return
    el.focus()
    el.setSelectionRange(pos, pos)
  })
}

function insert(token) {
  const result = insertToken(draft.value, token, caret())
  draft.value = result.text
  setCaret(result.cursor)
}

function insertField(label) {
  insert(`{${label}}`)
}

function insertOrg(org) {
  insert(`"${org.name}"`)
}

function insertRole(role) {
  insert(`"${role.name}"`)
}

function insertOp(op) {
  insert(` ${op} `)
}

function insertFn(fn) {
  insert(`${fn.name}()`)
  showFx.value = false
  setCaret(caret() - 1)
}
</script>

<template>
  <n-modal
    :show="show"
    preset="card"
    title="节点流转条件"
    style="width: 700px"
    :mask-closable="false"
    @update:show="v => emit('update:show', v)"
  >
    <div class="formula-modal">
      <aside class="left">
        <div class="tabs">
          <button type="button" :class="{ on: tab === 'form' }" @click="tab = 'form'">当前表单</button>
          <button type="button" :class="{ on: tab === 'org' }" @click="tab = 'org'">组织机构</button>
          <button type="button" :class="{ on: tab === 'role' }" @click="tab = 'role'">角色</button>
        </div>
        <div v-if="tab === 'form'" class="tree">
          <div class="group">系统字段</div>
          <button
            v-for="f in catalog.system"
            :key="f.code"
            type="button"
            class="item"
            @click="insertField(f.label)"
          >
            {{ f.label }}
          </button>
          <div class="group">表单字段</div>
          <button
            v-for="f in catalog.business"
            :key="f.code"
            type="button"
            class="item"
            @click="insertField(f.label)"
          >
            {{ f.label }}
          </button>
          <p v-if="!catalog.business.length" class="empty">暂无业务字段</p>
        </div>
        <div v-else-if="tab === 'org'" class="tree">
          <button
            v-for="o in flatOrgList"
            :key="o.id"
            type="button"
            class="item"
            :style="{ paddingLeft: `${12 + o.depth * 14}px` }"
            @click="insertOrg(o)"
          >
            {{ o.name }}
          </button>
        </div>
        <div v-else class="tree">
          <button
            v-for="r in roles"
            :key="r.id"
            type="button"
            class="item"
            @click="insertRole(r)"
          >
            {{ r.name }}
          </button>
        </div>
      </aside>
      <section class="right">
        <p class="lead">符合以下条件时进入这条连接线下的节点</p>
        <n-input
          ref="textareaRef"
          v-model:value="draft"
          type="textarea"
          :rows="8"
          placeholder='请从左侧面板选择字段或选项，例如 {请假天数} > 3'
        />
        <div class="ops">
          <button v-for="op in FORMULA_OPS" :key="op" type="button" class="chip" @click="insertOp(op)">{{ op }}</button>
          <button type="button" class="fx" @click="showFx = !showFx">fx 插入函数</button>
        </div>
        <ul v-if="showFx" class="fx-list">
          <li v-for="fn in FORMULA_FUNCTIONS" :key="fn.name">
            <button type="button" @click="insertFn(fn)">{{ fn.name }}</button>
            <span>{{ fn.tip }}</span>
          </li>
        </ul>
        <ul class="tips">
          <li>请从左侧面板选择字段或选项</li>
          <li>支持英文模式下运算符（+、-、*、/、&gt;、&lt;、==、!=、&lt;=、&gt;=）及函数</li>
          <li>参考：当报销金额大于 10000 时，可将流转条件设为 报销金额&gt;10000</li>
        </ul>
      </section>
    </div>
    <template #footer>
      <div class="footer">
        <n-button @click="close">取 消</n-button>
        <n-button type="primary" @click="confirm">确 定</n-button>
      </div>
    </template>
  </n-modal>
</template>

<style scoped>
.formula-modal {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 0;
  height: 420px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.left {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--line);
  background: #fafafa;
}
.tabs {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-bottom: 1px solid var(--line);
  background: #fff;
}
.tabs button {
  height: 36px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
}
.tabs button.on {
  color: var(--accent);
  border-bottom-color: var(--accent);
}
.tree {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 6px 0;
}
.group {
  margin: 8px 12px 4px;
  color: var(--text-tertiary);
  font-size: 12px;
}
.item {
  display: block;
  width: 100%;
  padding: 6px 12px;
  border: 0;
  background: transparent;
  text-align: left;
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
}
.item:hover { background: var(--accent-soft); color: var(--accent); }
.empty {
  margin: 12px;
  color: var(--text-tertiary);
  font-size: 12px;
}
.right {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 12px;
  background: #fff;
}
.lead {
  margin: 0;
  color: var(--text);
  font-size: 13px;
}
.ops {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.chip, .fx {
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: #fff;
  color: var(--text-secondary);
  font-size: 12px;
  cursor: pointer;
}
.fx {
  margin-left: auto;
  border-color: #c9dcff;
  color: var(--accent);
  background: var(--accent-soft);
}
.fx-list {
  margin: 0;
  padding: 8px;
  list-style: none;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: #fafafa;
}
.fx-list li {
  display: flex;
  gap: 10px;
  align-items: center;
  margin: 4px 0;
}
.fx-list button {
  border: 0;
  background: transparent;
  color: var(--accent);
  font-weight: 560;
  cursor: pointer;
}
.fx-list span { color: var(--text-tertiary); font-size: 12px; }
.tips {
  margin: 0;
  padding-left: 18px;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.7;
}
.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
