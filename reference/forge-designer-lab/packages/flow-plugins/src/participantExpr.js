/**
 * 参与者表达式编解码（docs/12 §5）
 * 支持：{Originator} | {FieldCode} | u(uuid) | ROLE(key) | DEPT(id) | SEARCHROLE({field},u(id))
 */

/**
 * @typedef {{
 *   type: 'originator'|'field'|'user'|'role'|'dept'|'manager'|'levelManager'|'searchRole'|'raw',
 *   code?: string, id?: string, label?: string, fieldCode?: string,
 *   roleUserId?: string, level?: number, target?: string
 * }} ParticipantToken
 */

export function parseParticipants(expr) {
  const text = String(expr || '').trim()
  if (!text)
    return []
  const tokens = []
  const parts = text.split(/[;；,，]+/).map(s => s.trim()).filter(Boolean)
  for (const part of parts) {
    if (part === '{Originator}' || part === '{发起人}') {
      tokens.push({ type: 'originator', code: 'Originator', label: '发起人' })
      continue
    }
    const field = part.match(/^\{([^{}]+)\}$/)
    if (field) {
      tokens.push({ type: 'field', fieldCode: field[1], code: field[1], label: field[1] })
      continue
    }
    const user = part.match(/^u\(([^)]+)\)$/i)
    if (user) {
      tokens.push({ type: 'user', id: user[1], label: user[1] })
      continue
    }
    const role = part.match(/^ROLE\(([^)]+)\)$/i)
    if (role) {
      tokens.push({ type: 'role', code: role[1], label: role[1] })
      continue
    }
    const dept = part.match(/^DEPT\(([^)]+)\)$/i)
    if (dept) {
      tokens.push({ type: 'dept', id: dept[1], label: dept[1] })
      continue
    }
    const manager = part.match(/^MANAGER\((.+)\)$/i)
    if (manager) {
      tokens.push({ type: 'manager', target: manager[1].trim(), label: '经理函数' })
      continue
    }
    const levelMgr = part.match(/^LEVELMANAGER\((.+)\s*,\s*(\d+)\)$/i)
    if (levelMgr) {
      tokens.push({
        type: 'levelManager',
        target: levelMgr[1].trim(),
        level: Number(levelMgr[2]) || 1,
        label: '逐层经理函数',
      })
      continue
    }
    const search = part.match(/^SEARCHROLE\(\{([^{}]+)\}\s*,\s*u\(([^)]+)\)\)$/i)
    if (search) {
      tokens.push({
        type: 'searchRole',
        fieldCode: search[1],
        roleUserId: search[2],
        label: `角色查找(${search[1]})`,
      })
      continue
    }
    tokens.push({ type: 'raw', code: part, label: part })
  }
  return tokens
}

export function serializeParticipants(tokens) {
  return (tokens || []).map((t) => {
    if (t.type === 'originator')
      return '{Originator}'
    if (t.type === 'field')
      return `{${t.fieldCode || t.code}}`
    if (t.type === 'user')
      return `u(${t.id})`
    if (t.type === 'role')
      return `ROLE(${t.code})`
    if (t.type === 'dept')
      return `DEPT(${t.id})`
    if (t.type === 'manager')
      return `MANAGER(${t.target || '{Originator}'})`
    if (t.type === 'levelManager')
      return `LEVELMANAGER(${t.target || '{Originator}'},${t.level || 1})`
    if (t.type === 'searchRole')
      return `SEARCHROLE({${t.fieldCode}},u(${t.roleUserId}))`
    return t.code || t.label || ''
  }).filter(Boolean).join(';')
}

/**
 * 人读 chip 文案
 */
export function displayParticipantTokens(tokens, ctx = {}) {
  const { users = [], roles = [], orgs = [], fields = [] } = ctx
  return (tokens || []).map((t) => {
    if (t.type === 'originator')
      return '{发起人}'
    if (t.type === 'field') {
      const hit = fields.find(f => f.fieldCode === t.fieldCode || f.code === t.fieldCode)
      return `{${hit?.label || t.fieldCode}}`
    }
    if (t.type === 'user') {
      const hit = users.find(u => String(u.id) === String(t.id))
      return `{${hit?.name || t.id}}`
    }
    if (t.type === 'role') {
      const hit = roles.find(r => r.roleKey === t.code || r.id === t.code)
      return hit?.name || t.code
    }
    if (t.type === 'dept') {
      const hit = orgs.find(o => String(o.id) === String(t.id))
      return hit?.name || t.id
    }
    if (t.type === 'manager')
      return `fx经理(${t.target || ''})`
    if (t.type === 'levelManager')
      return `fx逐层经理(${t.target || ''},${t.level || 1})`
    if (t.type === 'searchRole')
      return `fx角色查找(${t.fieldCode})`
    return t.label || t.code || ''
  })
}

export function tokensFromConfig(config) {
  if (config?.assigneeSource)
    return parseParticipants(config.assigneeSource)
  if (config?.expression)
    return parseParticipants(config.expression)
  const tokens = []
  if (config?.participantMode === 'originator')
    tokens.push({ type: 'originator', code: 'Originator', label: '发起人' })
  if (config?.formParticipantField)
    tokens.push({ type: 'field', fieldCode: config.formParticipantField, code: config.formParticipantField })
  for (const id of config?.candidateUsers || [])
    tokens.push({ type: 'user', id })
  for (const code of config?.candidateGroups || [])
    tokens.push({ type: 'role', code })
  for (const id of config?.users || [])
    tokens.push({ type: 'user', id })
  for (const code of config?.roles || [])
    tokens.push({ type: 'role', code })
  return tokens
}

/** 回写到节点 config（兼容旧字段） */
export function applyTokensToConfig(config, tokens) {
  const expr = serializeParticipants(tokens)
  config.assigneeSource = expr
  config.assignee = expr
  config.expression = expr
  config.candidateUsers = tokens.filter(t => t.type === 'user').map(t => t.id)
  config.candidateGroups = tokens.filter(t => t.type === 'role').map(t => t.code)
  config.users = [...config.candidateUsers]
  config.roles = [...config.candidateGroups]
  const field = tokens.find(t => t.type === 'field' || t.type === 'originator')
  if (field?.type === 'originator') {
    config.participantMode = 'originator'
    config.formParticipantField = ''
  }
  else if (field?.type === 'field') {
    config.participantMode = 'formField'
    config.formParticipantField = field.fieldCode
  }
  else if (config.candidateUsers.length) {
    config.participantMode = 'user'
  }
  else if (config.candidateGroups.length) {
    config.participantMode = 'role'
  }
  else if (tokens.some(t => t.type === 'searchRole' || t.type === 'dept')) {
    config.participantMode = 'expression'
  }
  return expr
}
