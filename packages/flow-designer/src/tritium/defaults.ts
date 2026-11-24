/**
 * 氚云式默认配置模板（存入 node.props / schema.settings）。
 * type 仍是自由字符串，此处只是货架/落点默认值，不是 schema 枚举。
 */
import { measureNodeSize } from '@scorpio/flow-geometry'

export const NODE_MENU = [
  { type: 'fillSheet', label: '经办', publishable: true, paletteGroup: 'node' as const },
  { type: 'approver', label: '审批', publishable: true, paletteGroup: 'node' as const },
  { type: 'join', label: '汇合', publishable: true, paletteGroup: 'node' as const },
  { type: 'carbonCopy', label: '抄送', publishable: true, paletteGroup: 'node' as const },
  { type: 'subProcess', label: '子流程', publishable: true, paletteGroup: 'subProcess' as const },
]

const LABELS: Record<string, string> = {
  start: '开始',
  end: '结束',
  fillSheet: '经办',
  approver: '审批',
  join: '汇合',
  carbonCopy: '抄送',
  subProcess: '子流程',
}

export function nodeLabel(type: string) {
  return LABELS[type] || type
}

export function defaultSettings(): Record<string, unknown> {
  return {
    modelKey: '',
    category: '',
    description: '',
    allowSubmitterWithdraw: false,
    skipWhenApproverIsOriginator: false,
    /** none | adjacent — 重复审批人自动通过 */
    autoApprovalMode: 'none',
    allowReuseSignature: true,
    allowUploadSignature: true,
    aiApprovalSuggest: false,
    aiApprovalOutputMode: 'system',
    aiApprovalOutputText: '',
    aiApprovalTrigger: 'auto',
    formKey: 'demo_form',
  }
}

function taskConfig(type: string): Record<string, unknown> {
  const isFill = type === 'fillSheet' || type === 'start'
  const isApprove = type === 'approver'
  return {
    taskType: 'assignee',
    participantMode: isFill ? 'originator' : 'role',
    assigneeSource: isFill ? '{Originator}' : 'ROLE(dept_manager)',
    assignee: isFill ? '{Originator}' : 'ROLE(dept_manager)',
    formParticipantField: '',
    candidateUsers: [],
    candidateGroups: isFill ? [] : ['dept_manager'],
    multiInstanceType: 'none',
    participateMethod: 'parallel',
    completionCondition: 'all',
    passRate: 100,
    approveExit: '100%',
    approveExitMode: 'percent',
    disapproveExit: isApprove ? '1' : '',
    disapproveExitMode: 'count',
    disapproveExitType: 1,
    disapproveExitActivityCode: '',
    formKey: '',
    formFieldPermissions: [],
    actions: isFill
      ? { save: true, submit: true, forward: true, reject: false, print: true }
      : {
          agree: true,
          disagree: true,
          forward: true,
          save: true,
          print: true,
          addSign: false,
          reject: false,
        },
    commentConfig: {},
    allowApprove: !isFill,
    allowReject: !isFill,
    allowRejectToStart: !isFill,
    allowDelegate: false,
    allowTerminate: false,
    requireSignature: false,
    requireComment: false,
    noParticipantPolicy: 'admin',
    notify: true,
    notifyMode: 'system',
    notifyTemplate: '',
    timeoutMode: 'none',
    overdueDays: 0,
    overdueHours: 0,
    overtimePolicy: 'remind',
    remindInterval: 60,
    timeoutRemindContent: '',
    printTemplatePolicy: 'INHERIT',
  }
}

export function defaultConfig(type: string): Record<string, unknown> {
  if (type === 'approver' || type === 'fillSheet' || type === 'start')
    return taskConfig(type)
  if (type === 'carbonCopy') {
    return {
      source: 'users',
      users: [],
      roles: [],
      expression: '',
      participantMode: 'user',
      assigneeSource: '',
      formFieldPermissions: [],
      notify: true,
      notifyMode: 'system',
      notifyTemplate: '',
    }
  }
  if (type === 'join') return { joinType: 'all', entryCondition: 1 }
  if (type === 'end') {
    return {
      endType: 'normal',
      notifyOriginator: false,
      formFieldPermissions: [],
      actions: { submit: true },
    }
  }
  if (type === 'subProcess') {
    return {
      schemaCode: '',
      calledElement: '',
      workflowVersion: 0,
      sync: false,
      waitFinish: false,
      finishStartActivity: false,
      participantMode: 'originator',
      assigneeSource: '{Originator}',
      assignee: '{Originator}',
      formParticipantField: '',
      candidateUsers: [],
      candidateGroups: [],
      dataMaps: [],
      approveExit: '100%',
      disapproveExit: '1',
    }
  }
  return {}
}

export function participantLabel(nodeType: string) {
  if (nodeType === 'approver') return '审批人'
  if (nodeType === 'carbonCopy') return '抄送人'
  if (nodeType === 'subProcess') return '子流程发起人'
  return '经办人'
}

export function defaultEdgeProps(): Record<string, unknown> {
  return {
    /** 氚云：always | formula | else */
    conditionType: 'always',
    formula: '',
  }
}

/** 开始/结束偏窄；经办/审批等任务节点偏宽（不必等宽） */
export function measureForType(type: string, name?: string) {
  const label = name || nodeLabel(type)
  if (type === 'start' || type === 'end') {
    return { w: 100, h: 42 }
  }
  if (type === 'fillSheet') {
    return { w: 160, h: 42 }
  }
  if (type === 'approver' || type === 'carbonCopy' || type === 'join') {
    const measured = measureNodeSize(label)
    return { w: Math.max(140, measured.w), h: measured.h }
  }
  return measureNodeSize(label)
}
