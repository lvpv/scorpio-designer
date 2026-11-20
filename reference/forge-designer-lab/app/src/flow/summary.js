export function conditionLabel(edge) {
  if (!edge)
    return ''
  if (edge.conditionType === 'else' || edge.isDefault)
    return 'else'
  if (edge.conditionType === 'always' && !edge.formula && !edge.condition)
    return ''
  const text = String(edge.label || edge.formula || edge.condition || '').trim()
  if (!text)
    return '请设置条件'
  return text.replace(/^\$\{|\}$/g, '')
}

export function nodeSummary(node, users = []) {
  const config = node?.config || {}
  if (node.nodeType === 'start')
    return '流程起点'
  if (node.nodeType === 'end')
    return config.endType === 'terminate' ? '终止流程' : '流程终点'
  if (node.nodeType === 'join')
    return config.joinType === 'any' ? '任一到达即汇合' : '全部到达后汇合'
  if (node.nodeType === 'subProcess')
    return config.calledElement || '未选择子流程'
  if (node.nodeType === 'carbonCopy') {
    if (config.source === 'expression')
      return '按表达式抄送'
    if (config.source === 'roles')
      return config.roles?.length ? `角色 ${config.roles.length} 个` : '未指定角色'
    return config.users?.length ? `抄送 ${config.users.length} 人` : '未指定接收人'
  }
  if (node.nodeType === 'fillSheet' || node.nodeType === 'approver')
    return [participantLabel(config, users), signLabel(config)].filter(Boolean).join(' · ')
  return '保留配置'
}

function participantLabel(config, users) {
  const mode = config.participantMode
  if (mode === 'originator' || config.assignee === '{Originator}' || config.assigneeSource === '{Originator}')
    return '发起人'
  if (mode === 'formField' || config.formParticipantField)
    return config.formParticipantField ? `表单字段 ${config.formParticipantField}` : '表单字段'
  const token = config.assigneeSource || config.assignee || ''
  if (token === '${deptManager}')
    return '发起人主管'
  if (token === '${initiator}')
    return '发起人'
  if (config.taskType === 'candidateGroups' || mode === 'role')
    return config.candidateGroups?.length ? `角色 ${config.candidateGroups.length} 个` : '未指定角色'
  if (config.taskType === 'candidateUsers' || mode === 'user')
    return config.candidateUsers?.length ? `指定 ${config.candidateUsers.length} 人` : '未指定人员'
  if (token === 'spel')
    return '表达式'
  const matched = String(token).match(/user_([^}]+)/)
  const user = users.find(item => item.id === matched?.[1])
  if (user)
    return user.name
  return token ? '指定人员' : '未指定'
}

function signLabel(config) {
  if (config.multiInstanceType === 'sequential' || config.participateMethod === 'sequential')
    return '依次处理'
  if (config.multiInstanceType === 'parallel') {
    if (config.completionCondition === 'any')
      return '或签'
    if (config.completionCondition === 'ratio')
      return `会签 ${config.passRate || 100}%`
    return '会签'
  }
  if (config.participateMethod === 'parallel' && config.multiInstanceType && config.multiInstanceType !== 'none')
    return '同时处理'
  return ''
}
