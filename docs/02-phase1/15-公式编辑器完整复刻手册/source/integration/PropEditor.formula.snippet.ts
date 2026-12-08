/**
 * PropEditor 公式接入片段（需嵌入宿主属性面板）
 * 依赖：本手册 source/core + source/ui/SdFormulaEditorModal.vue
 */
import { computed, ref } from 'vue'
import { buildFieldCatalog, formulaToDisplay } from '../core/index'
import SdFormulaEditorModal from '../ui/SdFormulaEditorModal.vue'

export type FormulaTarget = 'visibility' | 'defaultFormula' | 'expression'

export function useFormulaPropEditor(opts: {
  getNode: () => {
    code?: string
    type?: string
    label?: string
    props?: Record<string, unknown>
  } | null
  getFields: () => Array<{
    code: string
    label: string
    fieldType?: string
    children?: Array<{ code: string; label: string; fieldType?: string }>
  }>
  getOrgItems?: () => Array<{ id: string; name: string }>
  getRoleItems?: () => Array<{ id: string; name: string }>
  setProp: (key: string, value: unknown) => void
  setProps: (patch: Record<string, unknown>) => void
  setVisibility: (
    payload: { mode: 'formula'; expression: string } | null,
  ) => void
}) {
  const formulaOpen = ref(false)
  const formulaMode = ref<'condition' | 'expression'>('expression')
  const formulaDraft = ref('')
  const formulaTarget = ref<FormulaTarget>('expression')

  const formulaTargetResultType = computed(() => {
    if (formulaMode.value === 'condition') return ''
    const node = opts.getNode()
    if (formulaTarget.value === 'expression') {
      const rt = String(node?.props?.resultType || '').trim()
      if (rt) return rt
    }
    return String(node?.type || '')
  })

  function openFormulaEditor(
    mode: 'condition' | 'expression',
    target: FormulaTarget,
    current = '',
  ) {
    formulaMode.value = mode
    formulaTarget.value = target
    formulaDraft.value = current
    formulaOpen.value = true
  }

  function onFormulaConfirm(stored: string) {
    if (formulaTarget.value === 'visibility') {
      if (!stored.trim()) opts.setVisibility(null)
      else opts.setVisibility({ mode: 'formula', expression: stored })
      return
    }
    if (formulaTarget.value === 'defaultFormula') {
      opts.setProps({ defaultValueMode: 'formula', defaultFormula: stored })
      return
    }
    opts.setProp('expression', stored)
  }

  function toDisplay(stored: string) {
    const flat: Array<{ code: string; label: string; fieldType?: string }> = []
    for (const f of opts.getFields()) {
      if (f.children?.length) {
        flat.push({
          code: f.code,
          label: f.label,
          fieldType: f.fieldType || 'subTable',
        })
        for (const c of f.children) {
          flat.push({
            code: `${f.code}.${c.code}`,
            label: `${f.label}.${c.label}`,
            fieldType: c.fieldType,
          })
        }
      } else {
        flat.push({ code: f.code, label: f.label, fieldType: f.fieldType })
      }
    }
    return formulaToDisplay(stored, buildFieldCatalog(flat))
  }

  function clearVisibility() {
    opts.setVisibility(null)
  }

  function clearDefaultFormula() {
    opts.setProps({ defaultFormula: '' })
  }

  function clearExpression() {
    opts.setProp('expression', '')
  }

  return {
    formulaOpen,
    formulaMode,
    formulaDraft,
    formulaTargetResultType,
    formulaFields: computed(() => opts.getFields()),
    formulaOrgItems: computed(() => opts.getOrgItems?.() ?? []),
    formulaRoleItems: computed(() => opts.getRoleItems?.() ?? []),
    openFormulaEditor,
    onFormulaConfirm,
    toDisplay,
    clearVisibility,
    clearDefaultFormula,
    clearExpression,
    SdFormulaEditorModal,
  }
}

/**
 * 模板（样式见 ../ui/formula-entry.css）。
 * 预览文案用 toDisplay(存盘串)，空时显示占位。点整行打开弹层，叉只清除。
 * 不要再放「编辑公式」按钮。
 *
 * <div class="sd-fx-entry">
 *   <button type="button" class="sd-fx-entry__preview" :class="{ 'is-empty': !hideText }"
 *     @click="openFormulaEditor('condition', 'visibility', hideStored)">
 *     {{ hideText || '点击设置隐藏条件' }}
 *   </button>
 *   <button v-if="hideText" type="button" class="sd-fx-entry__clear" aria-label="清除隐藏条件"
 *     @click.stop="clearVisibility">×</button>
 * </div>
 *
 * 默认值公式：openFormulaEditor('expression', 'defaultFormula', stored) / clearDefaultFormula
 * 公式控件：openFormulaEditor('expression', 'expression', stored) / clearExpression
 *
 * <SdFormulaEditorModal
 *   v-model:open="formulaOpen"
 *   :model-value="formulaDraft"
 *   :mode="formulaMode"
 *   :fields="formulaFields"
 *   :field-label="node?.label || ''"
 *   :org-items="formulaOrgItems"
 *   :role-items="formulaRoleItems"
 *   :target-result-type="formulaTargetResultType"
 *   @confirm="onFormulaConfirm"
 * />
 */
