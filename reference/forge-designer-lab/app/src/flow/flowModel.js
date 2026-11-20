import branchSample from '../../../fixtures/flow-branch.model.json'
import { measureNodeSize } from '@forge/flow-geometry'

/**
 * 氚云式自由画布：条件写在边上，汇合点只是普通汇聚节点。
 * 不再把「分支网关」当成自动生成左右分支树的特殊类型。
 */
export const GATEWAY_TYPES = new Set()

export const NODE_MENU = [
  { type: 'fillSheet', label: '经办节点', publishable: true },
  { type: 'approver', label: '审批节点', publishable: true },
  { type: 'join', label: '汇合点', publishable: true },
  { type: 'carbonCopy', label: '抄送节点', publishable: true },
  { type: 'subProcess', label: '子流程', publishable: true },
]

const LABELS = {
  start: '开始',
  end: '结束',
  fillSheet: '经办节点',
  approver: '审批节点',
  join: '汇合点',
  carbonCopy: '抄送节点',
  subProcess: '子流程',
  condition: '条件',
  parallel: '并行',
  inclusive: '包容',
}

let sequence = 1

export function nodeLabel(type) {
  return LABELS[type] || type
}

export function defaultSettings() {
  return {
    modelKey: 'leave_approval',
    category: '人事',
    description: '',
    flowType: 'approval',
    designerType: 'approval',
    status: 0,
    version: 1,
    formType: 'dynamic',
    formKey: 'leave_apply',
    formUrl: '',
    todoDetailUrlTemplate: '',
    allowSubmitterWithdraw: false,
    allowMultiReturn: false,
    rejectStrategy: 'TO_INITIATOR_MODIFY',
    autoApprovalMode: 'none',
    notifyType: 'redis',
    notifyChannels: { todo: ['WEB'], result: ['WEB'], cc: ['WEB'] },
    notifyTemplates: { todo: 'FLOW_TODO_CARD', result: 'FLOW_RESULT_CARD', cc: 'FLOW_CC_CARD' },
    startListener: '',
    endListener: '',
    syncDingTalkTodo: false,
    allowReuseSignature: true,
    allowUploadSignature: true,
    skipWhenApproverIsOriginator: false,
    aiApprovalSuggest: false,
    aiApprovalOutputMode: 'system',
    aiApprovalOutputText: '',
    aiApprovalTrigger: 'auto',
  }
}

function taskConfig(type) {
  const isFill = type === 'fillSheet' || type === 'start'
  const isApprove = type === 'approver'
  return {
    taskType: 'assignee',
    /** originator | formField | role | user */
    participantMode: isFill ? 'originator' : 'role',
    assigneeSource: isFill ? '{Originator}' : 'ROLE(dept_manager)',
    assignee: isFill ? '{Originator}' : 'ROLE(dept_manager)',
    formParticipantField: '',
    candidateUsers: [],
    candidateGroups: isFill ? [] : ['dept_manager'],
    spel: '',
    multiInstanceType: 'none',
    /** parallel | sequential — 氚云 ParticipateMethod */
    participateMethod: 'parallel',
    completionCondition: 'all',
    passRate: 100,
    /** 同意出口：百分比带 %，如 100% */
    approveExit: '100%',
    approveExitMode: 'percent',
    /** 不同意人数/百分比 */
    disapproveExit: isApprove ? '1' : '',
    disapproveExitMode: 'count',
    /** 0 首个经办 1 前一经办 2 指定节点 3 直接否决 */
    disapproveExitType: 1,
    disapproveExitActivityCode: '',
    formKey: '',
    /** visible / editable / required / printable / downloadable */
    formFieldPermissions: [],
    actions: isFill
      ? { save: true, submit: true, forward: true, reject: false, print: true }
      : { agree: true, disagree: true, forward: true, save: true, print: true, addSign: false, reject: false },
    /** CommentConfig by actionKey */
    commentConfig: {},
    allowApprove: !isFill,
    allowReject: !isFill,
    allowRejectToStart: !isFill,
    allowDelegate: false,
    allowTerminate: false,
    requireSignature: false,
    requireComment: false,
    /** admin | skip */
    noParticipantPolicy: 'admin',
    notify: true,
    notifyMode: 'system',
    notifyTemplate: '',
    /** none | custom */
    timeoutMode: 'none',
    overdueDays: 0,
    overdueHours: 0,
    /** autoSubmit | remind | rejectPrev | rejectStart | autoAgree */
    overtimePolicy: 'remind',
    remindInterval: 60,
    timeoutRemindContent: '',
    printTemplatePolicy: 'INHERIT',
  }
}

export function defaultConfig(type) {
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
  if (type === 'join')
    return { joinType: 'all', entryCondition: 1 }
  if (type === 'end')
    return { endType: 'normal', notifyOriginator: false, formFieldPermissions: [], actions: { submit: true } }
  if (type === 'subProcess') {
    return {
      schemaCode: '',
      calledElement: '',
      workflowVersion: 0,
      /** false=发起后立即进下一节点；true=子流程结束后才进 */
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

/** 属性区「经办人/审批人/抄送人/子流程发起人」 */
export function participantLabel(nodeType) {
  if (nodeType === 'approver')
    return '审批人'
  if (nodeType === 'carbonCopy')
    return '抄送人'
  if (nodeType === 'subProcess')
    return '子流程发起人'
  return '经办人'
}

export function createNode(type) {
  const name = nodeLabel(type)
  const size = measureNodeSize(name)
  return {
    id: `N_${Date.now().toString(36)}_${sequence++}`,
    nodeType: type,
    name,
    x: 0,
    y: 0,
    width: size.w,
    height: size.h,
    config: defaultConfig(type),
  }
}

export function defaultEdgeData() {
  return {
    conditionType: 'always',
    formula: '',
    label: '',
    /** 标签锚点；0/空表示自动路径中点（氚云 TextX/TextY） */
    textX: 0,
    textY: 0,
    startDirection: 'bottom',
    endDirection: 'top',
    startDirectionCode: 1,
    endDirectionCode: -1,
    fixedPoint: false,
  }
}

export function createEdge(source, target, extra = {}) {
  return {
    id: `E_${Date.now().toString(36)}_${sequence++}`,
    source,
    target,
    ...defaultEdgeData(),
    ...extra,
  }
}

export function emptyFlow() {
  const start = { id: 'S', nodeType: 'start', name: '开始', config: defaultConfig('start') }
  const fill = createNode('fillSheet')
  fill.name = '发起人'
  const approve = createNode('approver')
  approve.name = '审批'
  const end = { id: 'E', nodeType: 'end', name: '结束', config: { endType: 'normal' } }
  return {
    processId: 'Process_new',
    name: '未命名流程',
    settings: defaultSettings(),
    nodes: [start, fill, approve, end],
    edges: [
      createEdge(start.id, fill.id),
      createEdge(fill.id, approve.id),
      createEdge(approve.id, end.id),
    ],
  }
}

export function branchFlow() {
  const model = structuredClone(branchSample)
  model.settings = {
    ...defaultSettings(),
    ...(model.settings || {}),
    modelKey: model.settings?.modelKey || 'ticket_fault_flow',
    category: model.settings?.category || '运维',
    formKey: model.settings?.formKey || 'ticket_fault',
    formType: model.settings?.formType || 'dynamic',
  }
  for (const node of model.nodes) {
    node.config = { ...defaultConfig(node.nodeType), ...node.config }
    const size = measureNodeSize(node.name, { width: node.width, height: node.height })
    node.width = size.w
    node.height = size.h
    // 样例里常有 175.5 半像素；落整像素避免默认发虚
    node.x = Math.round(Number(node.x) || 0)
    node.y = Math.round(Number(node.y) || 0)
    if (node.nodeType === 'approver' && node.config.assignee && node.config.assignee !== defaultConfig('approver').assignee)
      node.config.assigneeSource = node.config.assignee
    if (node.config.candidateGroups?.length && !String(node.config.assigneeSource || '').includes('ROLE('))
      node.config.assigneeSource = node.config.candidateGroups.map(k => `ROLE(${k})`).join(';')
  }
  for (const edge of model.edges) {
    Object.assign(edge, { ...defaultEdgeData(), ...edge })
    if (edge.isDefault || edge.conditionType === 'else') {
      edge.conditionType = 'else'
      edge.isDefault = true
    }
    else if (edge.condition || edge.formula)
      edge.conditionType = 'formula'
  }
  return model
}

export function isGateway(type) {
  return GATEWAY_TYPES.has(type)
}
