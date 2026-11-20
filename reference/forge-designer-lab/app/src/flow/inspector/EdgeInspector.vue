<script setup>
import { computed, inject, onMounted, ref } from 'vue'
import '@/designer/inspectorForm.css'
import { flowKey } from '../flowContext'
import { edgeById, nodeById } from '@forge/flow-plugins'
import { buildFieldCatalog, formulaToDisplay } from '../formulaFields'
import { useFlowCatalog } from '../useFlowCatalog'
import FormulaEditorModal from './FormulaEditorModal.vue'

const flow = inject(flowKey)
const { forms, roles, orgs, loadOrgs } = useFlowCatalog()
const showEditor = ref(false)
const warn = ref('')

onMounted(() => {
  loadOrgs?.()
})

const edge = computed(() => edgeById(flow.model, flow.state.selectedEdgeId))

const conditionType = computed(() => {
  if (!edge.value)
    return 'formula'
  if (edge.value.conditionType === 'else' || edge.value.isDefault)
    return 'else'
  return 'formula'
})

const catalog = computed(() => {
  const key = flow.model.settings?.formKey
  const form = forms.value.find(item => item.formKey === key)
  const fields = form?.fields || []
  return buildFieldCatalog(fields)
})

const displayFormula = computed(() => formulaToDisplay(edge.value?.formula || edge.value?.condition || '', catalog.value))

const targetNode = computed(() => edge.value ? nodeById(flow.model, edge.value.target) : null)

function patch(partial) {
  if (!edge.value)
    return
  flow.commitBefore()
  flow.updateEdge(edge.value.id, partial)
}

function onType(value) {
  warn.value = ''
  if (value === 'else') {
    if (targetNode.value?.nodeType === 'carbonCopy') {
      warn.value = 'else 条件不可连接到抄送节点，否则可能导致流程无法正常流转。'
      return
    }
    // 同级已有 else？允许但提示
    const siblings = flow.model.edges.filter(e => e.source === edge.value.source && e.id !== edge.value.id)
    if (siblings.some(e => e.conditionType === 'else' || e.isDefault))
      warn.value = '同一源节点已存在 else 分支，请确认条件互斥。'
    patch({ conditionType: 'else', isDefault: true, formula: '', condition: '', label: 'else' })
    return
  }
  patch({ conditionType: 'formula', isDefault: false, label: edge.value.label === 'else' ? '' : edge.value.label })
}

function onLabel(value) {
  patch({ label: value })
}

function openEditor() {
  if (conditionType.value === 'else')
    return
  showEditor.value = true
}

function onConfirm(formula) {
  patch({
    formula,
    condition: formula,
    conditionType: 'formula',
    isDefault: false,
  })
}
</script>

<template>
  <div v-if="edge" class="edge-inspector inspector-skin">
    <div class="inspector-skin__body">
      <n-form label-placement="top" size="small" @focusin="flow.commitBefore()">
        <n-form-item label="连接线名称">
          <n-input :value="edge.label || ''" placeholder="显示在连线上，可拖动调整位置" @update:value="onLabel" />
        </n-form-item>

        <n-form-item label="节点流转条件">
          <n-select
            :value="conditionType"
            :options="[
              { label: '自定义条件', value: 'formula' },
              { label: '使用 else 条件', value: 'else' },
            ]"
            @update:value="onType"
          />
        </n-form-item>

        <template v-if="conditionType === 'else'">
          <p class="hint">
            当不满足同级的所有条件时，进入这条连接线下的节点。
          </p>
          <p class="warn-static">
            注意：else 的同级分支条件与连接的节点类型无关，所有同级连接线都将参与条件判断，故不可将同级连接线连接于【抄送节点】。
          </p>
        </template>

        <template v-else>
          <p class="hint">
            当满足设置条件时，进入这条连接线下的节点；不设置条件时，默认都会进入这条连接线下的节点。
          </p>
          <div class="property-set" @click="openEditor">
            <div class="trigger">
              {{ displayFormula || '点击设置条件' }}
            </div>
            <button type="button" class="plus" title="设置条件" @click.stop="openEditor">+</button>
          </div>
        </template>
      </n-form>

      <p v-if="warn" class="warn">{{ warn }}</p>
    </div>

    <FormulaEditorModal
      v-model:show="showEditor"
      :formula="edge.formula || edge.condition || ''"
      :catalog="catalog"
      :orgs="orgs"
      :roles="roles"
      @confirm="onConfirm"
    />
  </div>
</template>

<style scoped>
.edge-inspector {
  animation: fade 140ms var(--ease);
  min-height: 100%;
}
.hint,
.warn-static {
  margin: 0 0 10px;
  color: var(--text-tertiary);
  font-size: 12px;
  line-height: 1.6;
}
.warn-static {
  color: #a16207;
}
.property-set {
  display: flex;
  gap: 8px;
  align-items: stretch;
}
.trigger {
  flex: 1;
  min-height: var(--control-h);
  padding: 6px 10px;
  border: 1px solid #d9d9d9;
  border-radius: var(--radius-xs);
  background: #fff;
  color: var(--text);
  font-size: 13px;
  line-height: 1.5;
  cursor: pointer;
  word-break: break-all;
  transition: border-color 120ms var(--ease);
}
.trigger:hover {
  border-color: var(--accent);
}
.plus {
  width: var(--control-h);
  flex: none;
  border: 1px solid #c9dcff;
  border-radius: var(--radius-xs);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  transition: background 120ms var(--ease);
}
.plus:hover {
  background: #dcebff;
}
.warn {
  margin-top: 10px;
  color: var(--danger);
  font-size: 12px;
  line-height: 1.5;
}
@keyframes fade {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
