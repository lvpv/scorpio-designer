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

turndown.addRule('underline', {
  filter: ['u'] as unknown as TurndownService.Filter,
  replacement: (content: string) =>
    content ? `<u>${content}</u>` : '',
})

turndown.addRule('keepImage', {
  filter: 'img',
  replacement: (_content: string, node: Node) => {
    const el = node as HTMLElement
    const alt = el.getAttribute?.('alt') || ''
    const src = el.getAttribute?.('src') || ''
    if (!src) return ''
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
