/**
 * Markdown 编辑器图片：复用 fieldAdapters.upload
 * 宿主侧对齐若依 useUpload（公有读直链落盘）；本包不直连业务上传 API。
 */
import type { FieldAdapters } from '../fieldAdapters'
import { isImageFile } from '../fileTypes'

/** 无 upload 适配器时，允许落入 data URL 的上限（与签名组件同思路） */
export const MD_IMAGE_DATA_URL_MAX_BYTES = 1.5 * 1024 * 1024

export type UploadFn = NonNullable<FieldAdapters['upload']>

export type ResolvedImage = {
  src: string
  alt: string
}

/** 去掉预签名 query，避免偶发把 X-Amz-* 写进 Markdown */
export function stripUrlQuery(url: string): string {
  const raw = String(url || '').trim()
  if (!raw) return ''
  const i = raw.indexOf('?')
  return i >= 0 ? raw.slice(0, i) : raw
}

export function isPersistableImageUrl(url: string): boolean {
  const u = stripUrlQuery(url)
  if (!u) return false
  if (u.startsWith('blob:')) return false
  return true
}

/** 与 SdUploadPrimitive 一致：优先 clipboard.files，再扫 items */
export function filesFromClipboard(e: ClipboardEvent): File[] {
  const fromFiles = Array.from(e.clipboardData?.files ?? [])
  if (fromFiles.length) return fromFiles
  const items = e.clipboardData?.items
  if (!items?.length) return []
  const out: File[] = []
  for (const item of Array.from(items)) {
    if (item.kind !== 'file') continue
    const f = item.getAsFile()
    if (f) out.push(f)
  }
  return out
}

export function filterImageFiles(files: File[]): File[] {
  return files.filter((f) => isImageFile(f.name, f.type))
}

const IMAGE_MIME_EXT: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/svg+xml': 'svg',
  'image/avif': 'avif',
  'image/heic': 'heic',
  'image/heif': 'heif',
  'image/tiff': 'tiff',
  'image/vnd.microsoft.icon': 'ico',
}

/** 按文件头识别真实图片类型（对齐后端 Tika，避免后缀与内容不一致） */
export async function sniffImageMime(blob: Blob): Promise<string | null> {
  const buf = new Uint8Array(await blob.slice(0, 16).arrayBuffer())
  if (buf.length < 3) return null
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  ) {
    return 'image/png'
  }
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg'
  }
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46) {
    return 'image/gif'
  }
  if (buf[0] === 0x42 && buf[1] === 0x4d) {
    return 'image/bmp'
  }
  if (
    buf.length >= 12 &&
    buf[0] === 0x52 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x46 &&
    buf[8] === 0x57 &&
    buf[9] === 0x45 &&
    buf[10] === 0x42 &&
    buf[11] === 0x50
  ) {
    return 'image/webp'
  }
  return null
}

/**
 * 校正粘贴/截图产生的 File：
 * 剪贴板常把 JPEG 标成 image.png，后缀与内容不一致时若依会拒。
 * 优先按文件头定 MIME/扩展名。
 */
export async function normalizeImageUploadFile(file: File): Promise<File> {
  const sniffed = await sniffImageMime(file)
  const mimeRaw = String(file.type || '').toLowerCase().trim()
  const mime =
    sniffed ||
    (mimeRaw && IMAGE_MIME_EXT[mimeRaw] ? mimeRaw : null) ||
    (mimeRaw.startsWith('image/') ? mimeRaw : null) ||
    'image/png'
  const normalizedMime = IMAGE_MIME_EXT[mime] ? mime : 'image/png'
  const ext = IMAGE_MIME_EXT[normalizedMime] || 'png'
  const rawName = String(file.name || '').trim()
  const base =
    (rawName.replace(/[\\/:*?"<>|]+/g, '_').replace(/\.[^.]+$/, '') ||
      `paste_${Date.now()}`).slice(0, 80)
  const nextName = `${base}.${ext}`
  if (file.name === nextName && file.type === normalizedMime) return file
  return new File([file], nextName, {
    type: normalizedMime,
    lastModified: file.lastModified || Date.now(),
  })
}

/** 剪贴板是否带富文本（含网页图）；有则交给 TipTap 默认粘贴，外链原样保留 */
export function clipboardHasRichHtml(e: ClipboardEvent): boolean {
  const html = e.clipboardData?.getData('text/html') || ''
  if (!html.trim()) return false
  return /<(img|p|div|table|ul|ol|h[1-6]|blockquote)\b/i.test(html)
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(reader.error || new Error('读取图片失败'))
    reader.readAsDataURL(file)
  })
}

/**
 * 本地 File → 持久 URL
 * 1) adapters.upload（若依）
 * 2) 无适配器/失败且体积允许 → data URL
 * 永不返回 blob:
 */
export async function resolveImageSrc(
  file: File,
  upload?: UploadFn | null,
): Promise<ResolvedImage | null> {
  const prepared = await normalizeImageUploadFile(file)
  const alt = prepared.name || 'image'
  if (upload) {
    try {
      const res = await upload(prepared)
      const url = stripUrlQuery(String(res?.url || ''))
      if (isPersistableImageUrl(url)) {
        return { src: url, alt: res?.name || alt }
      }
      console.warn('[editorImage] 上传未返回可落盘地址', res)
    } catch (err) {
      console.warn('[editorImage] 上传失败，尝试本地兜底', err)
    }
  }
  if (prepared.size <= MD_IMAGE_DATA_URL_MAX_BYTES) {
    try {
      const src = await fileToDataUrl(prepared)
      if (src.startsWith('data:')) return { src, alt }
    } catch (err) {
      console.warn('[editorImage] 转 data URL 失败', err)
    }
  }
  return null
}

/** 外链/临时地址 → File，再走 resolveImageSrc（转存） */
export async function remirrorImageUrl(
  src: string,
  upload?: UploadFn | null,
  nameHint = 'image.png',
): Promise<ResolvedImage | null> {
  const url = String(src || '').trim()
  if (!url) return null
  if (url.startsWith('data:')) {
    // 已是 data URL：若有 upload 则转 File 上传，否则保留
    if (!upload) return { src: url, alt: nameHint }
    try {
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], nameHint, {
        type: blob.type || 'image/png',
      })
      return resolveImageSrc(file, upload)
    } catch (err) {
      console.warn('[editorImage] data URL 转存失败', err)
      return { src: url, alt: nameHint }
    }
  }
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const blob = await res.blob()
    if (!blob.type.startsWith('image/') && !isImageFile(nameHint, blob.type)) {
      throw new Error('非图片资源')
    }
    const ext =
      blob.type.replace(/^image\//, '').replace(/\+.*$/, '') || 'png'
    const file = new File(
      [blob],
      nameHint.includes('.') ? nameHint : `image.${ext}`,
      { type: blob.type || `image/${ext}` },
    )
    return resolveImageSrc(file, upload)
  } catch (err) {
    console.warn('[editorImage] 外链拉取失败（常为跨域），请改手动上传', err)
    return null
  }
}
