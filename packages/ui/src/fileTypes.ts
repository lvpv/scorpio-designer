/**
 * 附件文件类型：内置扩展名 → 图标 / 可否预览
 * 宿主可用 registerFileType() 扩展或覆盖；预览走 fieldAdapters.previewFile。
 */
export type FilePreviewKind = 'image' | 'adapter' | false

export type FileTypeMeta = {
  /** 逻辑分类 */
  kind: string
  /** SdIcon 名（内置 file* 或宿主 registerIcon） */
  icon: string
  /**
   * image：组件内灯箱
   * adapter：交给宿主 previewFile
   * false：默认下载 / 另存为
   */
  preview: FilePreviewKind
  /** 图标着色（可选） */
  color?: string
}

const IMAGE: FileTypeMeta = {
  kind: 'image',
  icon: 'fileImage',
  preview: 'image',
  color: '#3370ff',
}

const BUILTIN_BY_EXT: Record<string, FileTypeMeta> = {
  png: IMAGE,
  jpg: IMAGE,
  jpeg: IMAGE,
  gif: IMAGE,
  webp: IMAGE,
  bmp: IMAGE,
  svg: IMAGE,
  ico: IMAGE,
  avif: IMAGE,
  heic: IMAGE,

  pdf: { kind: 'pdf', icon: 'filePdf', preview: 'adapter', color: '#e34d59' },

  doc: { kind: 'word', icon: 'fileWord', preview: 'adapter', color: '#2b579a' },
  docx: { kind: 'word', icon: 'fileWord', preview: 'adapter', color: '#2b579a' },

  xls: { kind: 'excel', icon: 'fileExcel', preview: 'adapter', color: '#217346' },
  xlsx: { kind: 'excel', icon: 'fileExcel', preview: 'adapter', color: '#217346' },
  csv: { kind: 'excel', icon: 'fileExcel', preview: 'adapter', color: '#217346' },

  ppt: { kind: 'ppt', icon: 'filePpt', preview: 'adapter', color: '#b7472a' },
  pptx: { kind: 'ppt', icon: 'filePpt', preview: 'adapter', color: '#b7472a' },

  zip: { kind: 'zip', icon: 'fileZip', preview: false, color: '#8f959e' },
  rar: { kind: 'zip', icon: 'fileZip', preview: false, color: '#8f959e' },
  '7z': { kind: 'zip', icon: 'fileZip', preview: false, color: '#8f959e' },
  tar: { kind: 'zip', icon: 'fileZip', preview: false, color: '#8f959e' },
  gz: { kind: 'zip', icon: 'fileZip', preview: false, color: '#8f959e' },

  mp4: { kind: 'video', icon: 'fileVideo', preview: 'adapter', color: '#722ed1' },
  webm: { kind: 'video', icon: 'fileVideo', preview: 'adapter', color: '#722ed1' },
  mov: { kind: 'video', icon: 'fileVideo', preview: 'adapter', color: '#722ed1' },

  mp3: { kind: 'audio', icon: 'fileAudio', preview: 'adapter', color: '#13c2c2' },
  wav: { kind: 'audio', icon: 'fileAudio', preview: 'adapter', color: '#13c2c2' },
  m4a: { kind: 'audio', icon: 'fileAudio', preview: 'adapter', color: '#13c2c2' },

  js: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  mjs: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  ts: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  tsx: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  jsx: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  vue: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  json: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  html: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  htm: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  css: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  scss: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  xml: { kind: 'code', icon: 'fileCode', preview: 'adapter', color: '#646a73' },
  md: { kind: 'text', icon: 'fileText', preview: 'adapter', color: '#646a73' },
  txt: { kind: 'text', icon: 'fileText', preview: 'adapter', color: '#646a73' },
}

export const UNKNOWN_FILE_TYPE: FileTypeMeta = {
  kind: 'unknown',
  icon: 'fileUnknown',
  preview: false,
  color: '#8f959e',
}

const customByExt = new Map<string, FileTypeMeta>()

function extOf(name: string): string {
  const i = name.lastIndexOf('.')
  if (i < 0 || i === name.length - 1) return ''
  return name.slice(i + 1).toLowerCase()
}

/** 解析文件类型元数据（扩展名优先，其次 mime） */
export function resolveFileType(
  name: string,
  mime?: string | null,
): FileTypeMeta {
  const ext = extOf(name)
  if (ext && customByExt.has(ext)) return customByExt.get(ext)!
  if (ext && BUILTIN_BY_EXT[ext]) return BUILTIN_BY_EXT[ext]

  if (mime) {
    if (mime.startsWith('image/')) return IMAGE
    if (mime === 'application/pdf') return BUILTIN_BY_EXT.pdf
    if (mime.startsWith('video/')) return BUILTIN_BY_EXT.mp4
    if (mime.startsWith('audio/')) return BUILTIN_BY_EXT.mp3
    if (mime.startsWith('text/')) return BUILTIN_BY_EXT.txt
  }
  return UNKNOWN_FILE_TYPE
}

/** 宿主扩展 / 覆盖扩展名映射 */
export function registerFileType(ext: string, meta: FileTypeMeta): void {
  const key = ext.replace(/^\./, '').toLowerCase()
  if (!key) return
  customByExt.set(key, meta)
}

export function listBuiltinFileExts(): string[] {
  return Object.keys(BUILTIN_BY_EXT)
}

export function isImageFile(name: string, mime?: string | null): boolean {
  return resolveFileType(name, mime).preview === 'image'
}
