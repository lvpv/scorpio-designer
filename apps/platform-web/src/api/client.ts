export type AppItem = {
  id: string
  name: string
  subtitle: string
  coverTone: 'teal' | 'ink' | 'sand' | 'rose'
  updatedAt: string
  schema: unknown
  flowSchema?: unknown
}

export type EntryItem = {
  id: string
  appId: string
  title: string
  status: 'draft' | 'submitted' | 'approved'
  values: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  return (await res.json()) as T
}

export const api = {
  listApps: () => request<{ items: AppItem[] }>('/api/apps'),
  getApp: (id: string) => request<AppItem>(`/api/apps/${id}`),
  saveApp: (id: string, body: Partial<AppItem>) =>
    request<AppItem>(`/api/apps/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  listEntries: (appId?: string) =>
    request<{ items: EntryItem[] }>(
      appId ? `/api/entries?appId=${encodeURIComponent(appId)}` : '/api/entries',
    ),
  createEntry: (body: Partial<EntryItem>) =>
    request<EntryItem>('/api/entries', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
}
