/**
 * TipTap：兼容常见 Markdown 粘贴 + 表格内 hr 清理
 * 链接语法 `[文字](url)` 由 @tiptap/extension-link 的 markdownLinks 负责
 */
// 经 vite alias 走源码时，裸依赖 @tiptap/core 不一定能解析；vue-3 已 re-export core
import { Extension } from '@tiptap/vue-3'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { renderMarkdown } from './renderMarkdown'

const MD_LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/

function looksLikeMarkdown(text: string): boolean {
  const t = text.trim()
  if (!t) return false
  if (MD_LINK_RE.test(t)) return true
  if (/^#{1,6}\s+\S/m.test(t)) return true
  if (/^(\s*[-*+]\s+|\s*\d+\.\s+)/m.test(t)) return true
  if (/^```/m.test(t) || /^\|.+\|/m.test(t)) return true
  if (/\*\*[^*]+\*\*|__[^_]+__/.test(t)) return true
  return false
}

export const MarkdownCompat = Extension.create({
  name: 'markdownCompat',

  addProseMirrorPlugins() {
    const editor = this.editor
    return [
      new Plugin({
        key: new PluginKey('stripHrInTable'),
        appendTransaction(_txs, _old, state) {
          const positions: number[] = []
          state.doc.descendants((node, pos) => {
            if (node.type.name !== 'horizontalRule') return
            const $pos = state.doc.resolve(pos)
            for (let d = $pos.depth; d > 0; d -= 1) {
              const n = $pos.node(d).type.name
              if (n === 'tableCell' || n === 'tableHeader') {
                positions.push(pos)
                break
              }
            }
          })
          if (!positions.length) return null
          let tr = state.tr
          for (let i = positions.length - 1; i >= 0; i -= 1) {
            const pos = positions[i]!
            const node = tr.doc.nodeAt(pos)
            if (node?.type.name === 'horizontalRule') {
              tr = tr.delete(pos, pos + node.nodeSize)
            }
          }
          return tr
        },
      }),
      new Plugin({
        key: new PluginKey('markdownPasteCompat'),
        props: {
          handlePaste(_view, event) {
            const cd = event.clipboardData
            if (!cd) return false
            const text = cd.getData('text/plain')
            if (!text || !looksLikeMarkdown(text)) return false
            const onlyLink = text.trim().match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
            if (onlyLink) {
              event.preventDefault()
              const [, label, href] = onlyLink
              editor
                .chain()
                .focus()
                .insertContent(
                  `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`,
                )
                .run()
              return true
            }
            event.preventDefault()
            const rendered = renderMarkdown(text)
            if (!rendered.trim()) return false
            editor.chain().focus().insertContent(rendered).run()
            return true
          },
        },
      }),
    ]
  },
})

function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeAttr(s: string) {
  return escapeHtml(s).replace(/'/g, '&#39;')
}
