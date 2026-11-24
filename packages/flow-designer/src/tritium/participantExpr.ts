/**
 * 参与者表达式编解码（对齐 lab / 氚云 docs/12 §5）
 * {Originator} | {FieldCode} | u(id) | ROLE(key) | DEPT(id) | MANAGER(...) | LEVELMANAGER(...) | SEARCHROLE(...)
 */

export type ParticipantToken = {
  type:
    | 'originator'
    | 'field'
    | 'user'
    | 'role'
    | 'dept'
    | 'manager'
    | 'levelManager'
    | 'searchRole'
    | 'raw'
  code?: string
  id?: string
  label?: string
  fieldCode?: string
  roleUserId?: string
  level?: number
  target?: string
}

export function parseParticipants(expr: string): ParticipantToken[] {
  const text = String(expr || '').trim()
  if (!text) return []
  const tokens: ParticipantToken[] = []
  const parts = text.split(/[;；,，]+/).map((s) => s.trim()).filter(Boolean)
  for (const part of parts) {
    if (part === '{Originator}' || part === '{发起人}') {
      tokens.push({ type: 'originator', code: 'Originator', label: '发起人' })
      continue
    }
    const field = part.match(/^\{([^{}]+)\}$/)
    if (field) {
      tokens.push({
        type: 'field',
        fieldCode: field[1],
        code: field[1],
        label: field[1],
      })
      continue
    }
    const user = part.match(/^u\(([^)]+)\)$/i) || part.match(/^USER\(([^)]+)\)$/i)
    if (user) {
      tokens.push({ type: 'user', id: user[1], label: user[1] })
      continue
    }
    const role = part.match(/^ROLE\(([^)]+)\)$/i)
    if (role) {
      tokens.push({ type: 'role', code: role[1], label: role[1] })
      continue
    }
    const dept =
      part.match(/^DEPT\(([^)]+)\)$/i) || part.match(/^ORG\(([^)]+)\)$/i)
    if (dept) {
      tokens.push({ type: 'dept', id: dept[1], label: dept[1] })
      continue
    }
    const manager = part.match(/^MANAGER\((.+)\)$/i)
    if (manager) {
      tokens.push({
        type: 'manager',
        target: manager[1].trim(),
        label: '经理函数',
      })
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
    const search = part.match(
      /^SEARCHROLE\(\{([^{}]+)\}\s*,\s*u\(([^)]+)\)\)$/i,
    )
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

export function serializeParticipants(tokens: ParticipantToken[]): string {
  return (tokens || [])
    .map((t) => {
      if (t.type === 'originator') return '{Originator}'
      if (t.type === 'field') return `{${t.fieldCode || t.code}}`
      if (t.type === 'user') return `u(${t.id})`
      if (t.type === 'role') return `ROLE(${t.code})`
      if (t.type === 'dept') return `DEPT(${t.id})`
      if (t.type === 'manager') return `MANAGER(${t.target || '{Originator}'})`
      if (t.type === 'levelManager')
        return `LEVELMANAGER(${t.target || '{Originator}'},${t.level || 1})`
      if (t.type === 'searchRole')
        return `SEARCHROLE({${t.fieldCode}},u(${t.roleUserId}))`
      return t.code || t.label || ''
    })
    .filter(Boolean)
    .join(';')
}

export function displayParticipantTokens(
  tokens: ParticipantToken[],
  ctx: {
    users?: { id: string; name: string }[]
    roles?: { id: string; name?: string; roleKey?: string }[]
    orgs?: { id: string; name: string }[]
    fields?: { fieldCode?: string; code?: string; label?: string; name?: string }[]
  } = {},
): string[] {
  const { users = [], roles = [], orgs = [], fields = [] } = ctx
  return (tokens || []).map((t) => {
    if (t.type === 'originator') return '{发起人}'
    if (t.type === 'field') {
      const hit = fields.find(
        (f) => f.fieldCode === t.fieldCode || f.code === t.fieldCode,
      )
      return `{${hit?.label || hit?.name || t.fieldCode}}`
    }
    if (t.type === 'user') {
      const hit = users.find((u) => String(u.id) === String(t.id))
      return `{${hit?.name || t.id}}`
    }
    if (t.type === 'role') {
      const hit = roles.find(
        (r) => r.roleKey === t.code || r.id === t.code,
      )
      return hit?.name || t.code || ''
    }
    if (t.type === 'dept') {
      const hit = orgs.find((o) => String(o.id) === String(t.id))
      return hit?.name || t.id || ''
    }
    if (t.type === 'manager') return `经理(${t.target || '{Originator}'})`
    if (t.type === 'levelManager')
      return `逐层经理(${t.target || '{Originator}'},${t.level || 1})`
    if (t.type === 'searchRole')
      return `角色查找({${t.fieldCode}},u(${t.roleUserId}))`
    return t.label || t.code || ''
  })
}

export function tokenKey(t: ParticipantToken): string {
  if (t.type === 'originator') return 'originator'
  if (t.type === 'field') return `field:${t.fieldCode}`
  if (t.type === 'user') return `user:${t.id}`
  if (t.type === 'role') return `role:${t.code}`
  if (t.type === 'dept') return `dept:${t.id}`
  if (t.type === 'manager') return `manager:${t.target}`
  if (t.type === 'levelManager') return `levelManager:${t.target}:${t.level}`
  if (t.type === 'searchRole') return `searchRole:${t.fieldCode}:${t.roleUserId}`
  return `raw:${t.code}`
}
