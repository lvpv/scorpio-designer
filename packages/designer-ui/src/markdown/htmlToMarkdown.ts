/**
 * TipTap HTML → Markdown（实时写回 schema）
 */
import TurndownService from 'turndown'
import { gfm } from 'turndown-plugin-gfm'

const turndown = new TurndownService({
  headingStyle: 'atx',
  codeBlockStyle: 'fenced',
  bulletListMarker: '-',
  emDelimiter: '*',
  strongDelimiter: '**',
})

turndown.use(gfm)

/**
 * TipTap 单元格内是 <p>，GFM 管道表会被换行打散；整表保留为 HTML，保证往返不丢表。
 * 同时清掉单元格里误插入的 <hr>（看起来像「删不掉的下划线」）。
 */
turndown.addRule('keepTable', {
  filter: 'table',
  replacement: (_content: string, node: Node) => {
    return `\n\n${sanitizeTableHtml(node as HTMLElement)}\n\n`
  },
})

function sanitizeTableHtml(el: HTMLElement): string {
  const html = String((el as HTMLElement).outerHTML || '')
  if (!html) return ''
  // 保留 colgroup/col 的 width，以便列宽拖拽结果能存盘往返
  return html
    .replace(/<hr\b[^>]*\/?>/gi, '')
    .replace(/<br\b[^>]*ProseMirror-trailingBreak[^>]*>/gi, '')
    .replace(
      /\sstyle="([^"]*)"/gi,
      (_m, style: string) => {
        const kept = String(style)
          .split(';')
          .map((s) => s.trim())
          .filter((s) => /^width\s*:/i.test(s) || /^min-width\s*:/i.test(s))
          .join('; ')
        return kept ? ` style="${kept}"` : ''
      },
    )
}

turndown.addRule('underline', {
  filter: ['u'] as unknown as TurndownService.Filter,
  replacement: (content: string) =>
    content ? `<u>${content}</u>` : '',
})

/** 无下划线链接保留 HTML，避免沦为 [text](url) 后丢掉样式 */
turndown.addRule('plainLink', {
  filter: (node: HTMLElement) => {
    if (String(node.nodeName || '').toLowerCase() !== 'a') return false
    const cls = String(node.getAttribute?.('class') || '')
    if (/\bsd-link--plain\b/.test(cls)) return true
    return /text-decoration\s*:\s*none/i.test(styleOf(node))
  },
  replacement: (content: string, node: Node) => {
    const el = node as HTMLElement
    const href = el.getAttribute?.('href') || ''
    if (!href || !content) return content || ''
    const title = el.getAttribute?.('title')
    const titleAttr = title ? ` title="${title.replace(/"/g, '&quot;')}"` : ''
    return `<a href="${href}" class="sd-link--plain"${titleAttr}>${content}</a>`
  },
})

/** 保留文字背景色 <mark data-color / style> */
turndown.addRule('keepHighlight', {
  filter: ['mark'] as unknown as TurndownService.Filter,
  replacement: (content: string, node: Node) => {
    if (!content) return ''
    const el = node as HTMLElement
    const color =
      el.getAttribute?.('data-color') ||
      (styleOf(node).match(/background-color\s*:\s*([^;]+)/i)?.[1] || '').trim()
    if (!color) return `<mark>${content}</mark>`
    return `<mark data-color="${color}" style="background-color: ${color}; color: inherit">${content}</mark>`
  },
})

turndown.addRule('keepImage', {
  filter: 'img',
  replacement: (_content: string, node: Node) => {
    const el = node as HTMLElement
    const alt = el.getAttribute?.('alt') || ''
    const src = el.getAttribute?.('src') || ''
    if (!src) return ''
    // blob: 不可落盘；上传完成前不应写进 schema
    if (/^blob:/i.test(src)) return alt ? `![${alt}]()` : ''
    return `![${alt}](${src})`
  },
})

function styleOf(node: Node): string {
  const el = node as HTMLElement
  if (typeof el.getAttribute !== 'function') return ''
  return el.getAttribute('style') || ''
}

/** 保留对齐 / 颜色等行内样式（测试期全开，后续可按裁决关掉） */
turndown.addRule('alignedBlock', {
  filter: (node: HTMLElement) => {
    const tag = String(node.nodeName || '').toLowerCase()
    if (!['p', 'h1', 'h2', 'h3', 'h4', 'div'].includes(tag)) return false
    return Boolean(styleOf(node))
  },
  replacement: (content: string, node: Node) => {
    const el = node as HTMLElement
    const style = styleOf(node)
    const tag = String(el.nodeName || 'p').toLowerCase()
    const body = content.trim()
    if (!body) return ''
    if (!style) return `${body}\n\n`
    return `<${tag} style="${style}">${body}</${tag}>\n\n`
  },
})

turndown.addRule('coloredSpan', {
  filter: (node: HTMLElement) => {
    if (String(node.nodeName || '').toLowerCase() !== 'span') return false
    return Boolean(styleOf(node))
  },
  replacement: (content: string, node: Node) => {
    const style = styleOf(node)
    if (!content) return ''
    if (!style) return content
    return `<span style="${style}">${content}</span>`
  },
})

export function htmlToMarkdown(html: string): string {
  const raw = String(html ?? '').trim()
  if (!raw || raw === '<p></p>') return ''
  return turndown.turndown(raw).trim()
}
