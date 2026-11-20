import { markRaw } from 'vue'
import TaskBasicPanel from './inspectors/TaskBasicPanel.vue'
import CirculateBasicPanel from './inspectors/CirculateBasicPanel.vue'
import CirculateAdvancedPanel from './inspectors/CirculateAdvancedPanel.vue'
import SubProcessBasicPanel from './inspectors/SubProcessBasicPanel.vue'
import SubProcessAdvancedPanel from './inspectors/SubProcessAdvancedPanel.vue'
import JoinHintPanel from './inspectors/JoinHintPanel.vue'
import StartHintPanel from './inspectors/StartHintPanel.vue'
import EndNodePanel from './inspectors/EndNodePanel.vue'
import ApproverAdvancedForm from './forms/ApproverAdvancedForm.vue'
import ApproverAssigneeForm from './forms/ApproverAssigneeForm.vue'
import ApproverPermissionForm from './forms/ApproverPermissionForm.vue'
import SubProcessForm from './forms/SubProcessForm.vue'

/**
 * 内置节点 Inspector；可用 overrides 替换单块
 * @param {{ ApproverAdvancedForm?: import('vue').Component }} [overrides]
 */
export function createBuiltinNodeInspectors(overrides = {}) {
  const Advanced = markRaw(overrides.ApproverAdvancedForm || ApproverAdvancedForm)

  return {
    fillSheet: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(TaskBasicPanel) },
      { id: 'advanced', label: '高级设置', pane: 'advanced', component: Advanced },
    ],
    approver: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(TaskBasicPanel) },
      { id: 'advanced', label: '高级设置', pane: 'advanced', component: Advanced },
    ],
    carbonCopy: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(CirculateBasicPanel) },
      { id: 'advanced', label: '高级设置', pane: 'advanced', component: markRaw(CirculateAdvancedPanel) },
    ],
    subProcess: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(SubProcessBasicPanel) },
      { id: 'advanced', label: '高级设置', pane: 'advanced', component: markRaw(SubProcessAdvancedPanel) },
    ],
    join: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(JoinHintPanel) },
    ],
    start: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(StartHintPanel) },
    ],
    end: [
      { id: 'basic', label: '基础设置', pane: 'basic', component: markRaw(EndNodePanel) },
    ],
  }
}

/** 供 flowRuntime 默认挂载的官方表单 */
export const builtinFlowForms = {
  ApproverAssigneeForm,
  ApproverPermissionForm,
  ApproverAdvancedForm,
  SubProcessForm,
}
