import { describe, expect, it, vi } from 'vitest'
import { runChunkedUpload } from '../chunkUpload'

describe('runChunkedUpload', () => {
  it('splits file and reports progress', async () => {
    const blob = new Blob([new Uint8Array(10)])
    const file = new File([blob], 'demo.txt', { type: 'text/plain' })
    const uploadChunk = vi.fn(async () => {})
    const progress = vi.fn()
    const result = await runChunkedUpload(file, {
      chunkSize: 4,
      onProgress: progress,
      uploadChunk,
      complete: async (f) => ({
        uid: 'u1',
        name: f.name,
        size: f.size,
        url: 'blob:demo',
      }),
    })
    expect(result?.uid).toBe('u1')
    expect(uploadChunk.mock.calls.length).toBeGreaterThanOrEqual(1)
    expect(progress).toHaveBeenCalled()
    const last = progress.mock.calls.at(-1)?.[0] as { percent: number }
    expect(last.percent).toBe(100)
  })
})
