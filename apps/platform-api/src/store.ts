/**
 * 本地 JSON 持久化（生产验证用）。正式环境可换 MySQL + scorpio-framework。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
const dbPath = join(root, 'db.json')

export type AppRecord = {
  id: string
  name: string
  subtitle: string
  coverTone: 'teal' | 'ink' | 'sand' | 'rose'
  updatedAt: string
  schema: unknown
  flowSchema?: unknown
}

export type EntryRecord = {
  id: string
  appId: string
  title: string
  status: 'draft' | 'submitted' | 'approved'
  values: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

type Db = {
  apps: AppRecord[]
  entries: EntryRecord[]
}

function emptyDb(): Db {
  const now = new Date().toISOString()
  return {
    apps: [
      {
        id: 'app_leave',
        name: '请假申请',
        subtitle: '人事 · 弹性工时与审批',
        coverTone: 'teal',
        updatedAt: now,
        schema: {
          schemaVersion: 1,
          code: 'FleaveDemo',
          title: '请假申请',
          fieldSeq: 4,
          config: { labelPosition: 'top', size: 'medium' },
          fields: [
            {
              code: 'F0000001',
              type: 'input',
              label: '申请人',
              props: { placeholder: '姓名' },
            },
            {
              code: 'F0000002',
              type: 'date',
              label: '开始日期',
              props: {},
            },
            {
              code: 'F0000003',
              type: 'date',
              label: '结束日期',
              props: {},
            },
            {
              code: 'F0000004',
              type: 'textarea',
              label: '事由',
              props: { placeholder: '简要说明' },
            },
          ],
          rules: [],
        },
      },
      {
        id: 'app_expense',
        name: '费用报销',
        subtitle: '财务 · 票据与分摊',
        coverTone: 'sand',
        updatedAt: now,
        schema: {
          schemaVersion: 1,
          code: 'FexpenseDemo',
          title: '费用报销',
          fieldSeq: 3,
          config: { labelPosition: 'top' },
          fields: [
            {
              code: 'F0000001',
              type: 'input',
              label: '费用说明',
              props: {},
            },
            {
              code: 'F0000002',
              type: 'money',
              label: '金额',
              props: {},
            },
            {
              code: 'F0000003',
              type: 'upload',
              label: '票据',
              props: { listType: 'image' },
            },
          ],
          rules: [],
        },
      },
      {
        id: 'app_visit',
        name: '客户拜访',
        subtitle: '销售 · 行程与跟进',
        coverTone: 'ink',
        updatedAt: now,
        schema: {
          schemaVersion: 1,
          code: 'FvisitDemo',
          title: '客户拜访',
          fieldSeq: 3,
          config: { labelPosition: 'top' },
          fields: [
            {
              code: 'F0000001',
              type: 'input',
              label: '客户名称',
              props: {},
            },
            {
              code: 'F0000002',
              type: 'location',
              label: '拜访地点',
              props: {},
            },
            {
              code: 'F0000003',
              type: 'textarea',
              label: '纪要',
              props: {},
            },
          ],
          rules: [],
        },
      },
    ],
    entries: [],
  }
}

function ensure(): Db {
  if (!existsSync(root)) mkdirSync(root, { recursive: true })
  if (!existsSync(dbPath)) {
    const db = emptyDb()
    writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8')
    return db
  }
  return JSON.parse(readFileSync(dbPath, 'utf8')) as Db
}

function save(db: Db) {
  if (!existsSync(root)) mkdirSync(root, { recursive: true })
  writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8')
}

export function listApps() {
  return ensure().apps
}

export function getApp(id: string) {
  return ensure().apps.find((a) => a.id === id) || null
}

export function upsertApp(app: AppRecord) {
  const db = ensure()
  const i = db.apps.findIndex((a) => a.id === app.id)
  if (i >= 0) db.apps[i] = app
  else db.apps.unshift(app)
  save(db)
  return app
}

export function listEntries(appId?: string) {
  const db = ensure()
  return appId ? db.entries.filter((e) => e.appId === appId) : db.entries
}

export function createEntry(entry: EntryRecord) {
  const db = ensure()
  db.entries.unshift(entry)
  save(db)
  return entry
}

export function updateEntry(id: string, patch: Partial<EntryRecord>) {
  const db = ensure()
  const i = db.entries.findIndex((e) => e.id === id)
  if (i < 0) return null
  db.entries[i] = { ...db.entries[i], ...patch, updatedAt: new Date().toISOString() }
  save(db)
  return db.entries[i]
}
