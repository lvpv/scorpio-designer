/**
 * Scorpio Platform API · 生产验证宿主后端（Hono）
 * 正式生产可替换为 scorpio-framework + Spring Boot。
 */
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import {
  createEntry,
  getApp,
  listApps,
  listEntries,
  updateEntry,
  upsertApp,
  type AppRecord,
  type EntryRecord,
} from './store'

const app = new Hono()
app.use('*', cors({ origin: '*' }))

app.get('/api/health', (c) => c.json({ ok: true, service: 'platform-api' }))

app.get('/api/apps', (c) => c.json({ items: listApps() }))

app.get('/api/apps/:id', (c) => {
  const row = getApp(c.req.param('id'))
  if (!row) return c.json({ error: 'not_found' }, 404)
  return c.json(row)
})

app.put('/api/apps/:id', async (c) => {
  const id = c.req.param('id')
  const body = (await c.req.json()) as Partial<AppRecord>
  const prev = getApp(id)
  const next: AppRecord = {
    id,
    name: body.name || prev?.name || '未命名应用',
    subtitle: body.subtitle || prev?.subtitle || '',
    coverTone: body.coverTone || prev?.coverTone || 'teal',
    updatedAt: new Date().toISOString(),
    schema: body.schema ?? prev?.schema ?? { schemaVersion: 1, code: id, fields: [], rules: [] },
    flowSchema: body.flowSchema ?? prev?.flowSchema,
  }
  return c.json(upsertApp(next))
})

app.get('/api/entries', (c) => {
  const appId = c.req.query('appId') || undefined
  return c.json({ items: listEntries(appId) })
})

app.post('/api/entries', async (c) => {
  const body = (await c.req.json()) as Partial<EntryRecord>
  if (!body.appId) return c.json({ error: 'appId_required' }, 400)
  const now = new Date().toISOString()
  const row: EntryRecord = {
    id: `ent_${Date.now().toString(36)}`,
    appId: body.appId,
    title: body.title || '未命名记录',
    status: body.status || 'submitted',
    values: body.values || {},
    createdAt: now,
    updatedAt: now,
  }
  return c.json(createEntry(row), 201)
})

app.patch('/api/entries/:id', async (c) => {
  const row = updateEntry(c.req.param('id'), await c.req.json())
  if (!row) return c.json({ error: 'not_found' }, 404)
  return c.json(row)
})

/** 演示分片上传：收整文件（浏览器可直接 POST），返回 blob 元数据 */
app.post('/api/upload', async (c) => {
  const form = await c.req.parseBody()
  const file = form.file
  if (!file || typeof file === 'string') {
    return c.json({ error: 'file_required' }, 400)
  }
  const f = file as File
  return c.json({
    uid: `up_${Date.now().toString(36)}`,
    name: f.name,
    size: f.size,
    type: f.type,
    url: `https://placehold.co/400x240/png?text=${encodeURIComponent(f.name.slice(0, 12))}`,
  })
})

const port = Number(process.env.PORT || 8787)
console.log(`[platform-api] http://127.0.0.1:${port}`)
serve({ fetch: app.fetch, port })
