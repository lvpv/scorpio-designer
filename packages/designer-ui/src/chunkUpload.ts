/**
 * 分片上传工具：按 chunkSize 切文件并回调进度；宿主在 uploadChunk / complete 里对接真实 API。
 */
import type { UploadAdapterContext, UploadProgressInfo } from './fieldAdapters'

export type ChunkUploadResult = {
  uid: string
  name: string
  size?: number
  url?: string
  type?: string
}

export type ChunkUploadHandlers = {
  chunkSize?: number
  signal?: AbortSignal
  onProgress?: (info: UploadProgressInfo) => void
  /** 上传第 index 片（0-based） */
  uploadChunk: (ctx: {
    chunk: Blob
    index: number
    total: number
    start: number
    end: number
    file: File
  }) => Promise<void>
  /** 全部分片完成后合并 / 换取最终 URL */
  complete: (file: File) => Promise<ChunkUploadResult | null>
}

const DEFAULT_CHUNK = 256 * 1024

export async function runChunkedUpload(
  file: File,
  handlers: ChunkUploadHandlers,
): Promise<ChunkUploadResult | null> {
  const chunkSize = Math.max(16 * 1024, handlers.chunkSize ?? DEFAULT_CHUNK)
  const total = Math.max(1, Math.ceil(file.size / chunkSize) || 1)
  let loaded = 0

  for (let index = 0; index < total; index++) {
    if (handlers.signal?.aborted) {
      throw new DOMException('Upload aborted', 'AbortError')
    }
    const start = index * chunkSize
    const end = Math.min(file.size, start + chunkSize)
    const chunk = file.slice(start, end)
    await handlers.uploadChunk({
      chunk,
      index,
      total,
      start,
      end,
      file,
    })
    loaded = end
    const percent =
      file.size <= 0 ? 100 : Math.min(100, Math.round((loaded / file.size) * 100))
    handlers.onProgress?.({
      percent,
      loaded,
      total: file.size,
      chunkIndex: index,
      chunkTotal: total,
    })
  }

  return handlers.complete(file)
}

/**
 * Playground / 本地演示：模拟分片延时 + object URL，无需真实后端。
 */
export function createDemoChunkUpload(options?: {
  chunkSize?: number
  delayMs?: number
}): NonNullable<import('./fieldAdapters').FieldAdapters['upload']> {
  const chunkSize = options?.chunkSize ?? DEFAULT_CHUNK
  const delayMs = options?.delayMs ?? 60

  return async (file, ctx) => {
    const wait = (ms: number) =>
      new Promise<void>((resolve, reject) => {
        if (ctx?.signal?.aborted) {
          reject(new DOMException('Upload aborted', 'AbortError'))
          return
        }
        const t = window.setTimeout(resolve, ms)
        ctx?.signal?.addEventListener(
          'abort',
          () => {
            window.clearTimeout(t)
            reject(new DOMException('Upload aborted', 'AbortError'))
          },
          { once: true },
        )
      })

    return runChunkedUpload(file, {
      chunkSize: ctx?.chunkSize ?? chunkSize,
      signal: ctx?.signal,
      onProgress: ctx?.onProgress,
      uploadChunk: async () => {
        await wait(delayMs)
      },
      complete: async (f) => ({
        uid: `up_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
        name: f.name,
        size: f.size,
        url: URL.createObjectURL(f),
        type: f.type || undefined,
      }),
    })
  }
}

/** 把 UploadAdapterContext 透传给 runChunkedUpload */
export function adapterCtxToHandlers(
  ctx: UploadAdapterContext | undefined,
  handlers: Omit<ChunkUploadHandlers, 'onProgress' | 'signal' | 'chunkSize'>,
): ChunkUploadHandlers {
  return {
    ...handlers,
    chunkSize: ctx?.chunkSize,
    signal: ctx?.signal,
    onProgress: ctx?.onProgress,
  }
}
