/**
 * 字段 Inspector 块工厂 — 默认使用包内属性表单
 */
import { markRaw } from 'vue'
import ColumnLayoutBasicPanel from './inspectors/ColumnLayoutBasicPanel.vue'
import TabsBasicPanel from './inspectors/TabsBasicPanel.vue'
import SubTableBasicPanel from './inspectors/SubTableBasicPanel.vue'
import GroupTitleBasicPanel from './inspectors/GroupTitleBasicPanel.vue'
import FieldBasicForm from './forms/FieldBasicForm.vue'
import FieldPropsForm from './forms/FieldPropsForm.vue'
import DataSourceForm from './forms/DataSourceForm.vue'
import FieldStyleForm from './forms/FieldStyleForm.vue'
import FieldRuleForm from './forms/FieldRuleForm.vue'

const builtinForms = {
  FieldBasicForm,
  FieldPropsForm,
  DataSourceForm,
  FieldStyleForm,
  FieldRuleForm,
}

/**
 * @param {Partial<typeof builtinForms>} [overrides]
 */
export function createDefaultFieldInspectors(overrides = {}) {
  const forms = { ...builtinForms, ...overrides }
  return [
    { id: 'basic', label: '基础', pane: 'basic', component: markRaw(forms.FieldBasicForm) },
    { id: 'props', label: '属性', pane: 'props', component: markRaw(forms.FieldPropsForm) },
    { id: 'data', label: '数据', pane: 'data', component: markRaw(forms.DataSourceForm) },
    { id: 'style', label: '样式', pane: 'style', component: markRaw(forms.FieldStyleForm) },
    { id: 'rule', label: '规则', pane: 'rule', component: markRaw(forms.FieldRuleForm) },
  ]
}

/**
 * @param {Partial<typeof builtinForms>} [overrides]
 */
export function createLayoutFieldInspectors(overrides = {}) {
  const forms = { ...builtinForms, ...overrides }
  const sharedTail = [
    { id: 'props', label: '属性', pane: 'props', component: markRaw(forms.FieldPropsForm) },
    { id: 'data', label: '数据', pane: 'data', component: markRaw(forms.DataSourceForm) },
    { id: 'style', label: '样式', pane: 'style', component: markRaw(forms.FieldStyleForm) },
    { id: 'rule', label: '规则', pane: 'rule', component: markRaw(forms.FieldRuleForm) },
  ]
  return {
    columnLayout: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(ColumnLayoutBasicPanel) },
      ...sharedTail,
    ],
    tabs: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(TabsBasicPanel) },
      ...sharedTail,
    ],
    subTable: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(SubTableBasicPanel) },
      ...sharedTail,
    ],
    groupTitle: [
      { id: 'basic', label: '基础', pane: 'basic', component: markRaw(GroupTitleBasicPanel) },
      { id: 'style', label: '样式', pane: 'style', component: markRaw(forms.FieldStyleForm) },
    ],
  }
}

export {
  FieldBasicForm,
  FieldPropsForm,
  DataSourceForm,
  FieldStyleForm,
  FieldRuleForm,
}
