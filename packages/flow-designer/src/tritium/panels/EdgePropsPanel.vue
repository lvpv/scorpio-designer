<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { flowDesignerKey } from '../keys'
import FormulaModal from './FormulaModal.vue'

const ctx = inject(flowDesignerKey)!
const edge = computed(() => ctx.selectedEdge.value)
const showFormula = ref(false)
const warn = ref('')

const conditionType = computed(() => {
  if (!edge.value) return 'formula'
  const v = edge.value.props?.conditionType
  if (v === 'else' || edge.value.props?.isDefault) return 'else'
  if (v === 'always' || v === 'none') return 'always'
  return 'formula'
})

const targetNode = computed(() => {
  if (!edge.value) return null
  return ctx.schema.value.nodes.find((n) => n.id === edge.value!.target) || null
})

const displayFormula = computed(() =>
  String(edge.value?.props?.formula || edge.value?.props?.condition || ''),
)
const linkWarnMsg = computed(() => warn.value || ctx.linkWarn.value)

function setLabel(v: string) {
  if (!edge.value) return
  ctx.commitBefore()
  ctx.patchEdge(edge.value.id, { label: v })
}

function setConditionType(v: string) {
  if (!edge.value) return
  warn.value = ''
  if (v === 'else') {
    if (targetNode.value?.type === 'carbonCopy') {
      warn.value =
        'else 条件不可连接到抄送节点，否则可能导致流程无法正常流转。'
      return
    }
    const siblings = ctx.schema.value.edges.filter(
      (e) => e.source === edge.value!.source && e.id !== edge.value!.id,
    )
    if (
      siblings.some(
        (e) => e.props?.conditionType === 'else' || e.props?.isDefault,
      )
    ) {
      warn.value = '同一源节点已存在 else 分支，请确认条件互斥。'
    }
    ctx.commitBefore()
    ctx.patchEdge(edge.value.id, {
      label: 'else',
      props: {
        ...(edge.value.props || {}),
        conditionType: 'else',
        isDefault: true,
        formula: '',
        condition: '',
      },
    })
    return
  }
  if (v === 'always' || v === 'none') {
    ctx.commitBefore()
    const props = { ...(edge.value.props || {}) }
    props.conditionType = 'always'
    Reflect.deleteProperty(props, 'isDefault')
    Reflect.deleteProperty(props, 'formula')
    Reflect.deleteProperty(props, 'condition')
    ctx.patchEdge(edge.value.id, {
      label: edge.value.label === 'else' ? '' : edge.value.label,
      props,
    })
    return
  }
  ctx.commitBefore()
  const props = { ...(edge.value.props || {}) }
  props.conditionType = 'formula'
  Reflect.deleteProperty(props, 'isDefault')
  ctx.patchEdge(edge.value.id, {
    label: edge.value.label === 'else' ? '' : edge.value.label,
    props,
  })
}

function setFormula(v: string) {
  if (!edge.value) return
  ctx.commitBefore()
  ctx.patchEdge(edge.value.id, {
    props: {
      ...(edge.value.props || {}),
      formula: v,
      condition: v,
      conditionType: 'formula',
      isDefault: false,
    },
  })
}

function openEditor() {
  if (conditionType.value === 'else') return
  showFormula.value = true
}
</script>

<template>
  <div v-if="edge" class="sd-flow-panel">
    <label>连接线名称</label>
    <input
      :value="edge.label || ''"
      placeholder="显示在连线上，可拖动调整位置"
      @change="setLabel(($event.target as HTMLInputElement).value)"
    />

    <label>节点流转条件</label>
    <select
      :value="conditionType === 'always' ? 'formula' : conditionType"
      @change="setConditionType(($event.target as HTMLSelectElement).value)"
    >
      <option value="formula">自定义条件</option>
      <option value="else">使用 else 条件</option>
    </select>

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
        <button type="button" class="plus" title="设置条件" @click.stop="openEditor">
          +
        </button>
      </div>
    </template>

    <p v-if="linkWarnMsg" class="warn">{{ linkWarnMsg }}</p>

    <FormulaModal
      :open="showFormula"
      :model-value="displayFormula"
      @update:open="showFormula = $event"
      @confirm="setFormula"
    />
  </div>
</template>

<style scoped>
.hint,
.warn-static {
  margin: 0 0 10px;
  color: #8f959e;
  font-size: 12px;
  line-height: 1.6;
}
.warn-static {
  color: #d97706;
}
.warn {
  margin: 8px 0 0;
  color: #f54a45;
  font-size: 12px;
  line-height: 1.5;
}
.property-set {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  margin-bottom: 12px;
  padding: 4px 8px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
  background: #fafafa;
  cursor: pointer;
}
.property-set:hover {
  border-color: #2d7bff;
}
.trigger {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  color: #1f2329;
  word-break: break-all;
}
.plus {
  flex: none;
  width: 22px;
  height: 22px;
  border: 1px dashed #c9cdd4;
  border-radius: 4px;
  background: var(--sd-color-bg, #fff);
  color: #8f959e;
  cursor: pointer;
  line-height: 1;
}
</style>
