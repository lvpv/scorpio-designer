/**
 * Markdown → 安全 HTML（画布 / 预览渲染）
 */
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import type { Config as DomPurifyConfig } from 'dompurify'

marked.setOptions({
  gfm: true,
  breaks: true,
})

const PURIFY: DomPurifyConfig = {
  ALLOWED_TAGS: [
    'a',
    'b',
    'blockquote',
    'br',
    'code',
    'col',
    'colgroup',
    'del',
    'div',
    'em',
    'h1',
    'h2',
    'h3',
    'h4',
    'hr',
    'i',
    'img',
    'input',
    'li',
    'mark',
    'ol',
    'p',
    'pre',
    's',
    'span',
    'strong',
    'table',
    'tbody',
    'td',
    'th',
    'thead',
    'tr',
    'u',
    'ul',
  ],
  ALLOWED_ATTR: [
    'href',
    'src',
    'alt',
    'title',
    'target',
    'rel',
    'class',
    'style',
    'align',
    'colspan',
    'rowspan',
    'checked',
    'disabled',
    'type',
    'data-color',
  ],
  ALLOW_DATA_ATTR: false,
  RETURN_TRUSTED_TYPE: false,
}

function purify(html: string): string {
  const supported =
    typeof window !== 'undefined' &&
    (DOMPurify as { isSupported?: boolean }).isSupported !== false
  if (supported) {
    try {
      return String(DOMPurify.sanitize(html, PURIFY))
    } catch {
      /* fall through */
    }
  }
  /* Node / 无 DOM：粗过滤，避免裸 script */
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '')
}

/** 将 Markdown 转为消毒后的 HTML */
export function renderMarkdown(source: string): string {
  const raw = String(source ?? '')
  if (!raw.trim()) return ''
  const html = marked.parse(raw, { async: false }) as string
  return purify(html)
}

/** 旧 contentIsHtml：仅消毒，不经 Markdown */
export function sanitizeHtml(source: string): string {
  const raw = String(source ?? '')
  if (!raw.trim()) return ''
  return purify(raw)
}
