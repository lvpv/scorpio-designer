import { describe, expect, it } from 'vitest'
import { htmlToMarkdown } from '../htmlToMarkdown'
import { renderMarkdown } from '../renderMarkdown'

describe('renderMarkdown', () => {
  it('renders headings lists and links', () => {
    const html = renderMarkdown('## 标题\n\n- a\n- b\n\n[文档](https://example.com)')
    expect(html).toMatch(/<h2>/)
    expect(html).toMatch(/<li>/)
    expect(html).toMatch(/href="https:\/\/example.com"/)
  })

  it('strips script tags', () => {
    const html = renderMarkdown('hello <script>alert(1)</script>')
    expect(html).not.toMatch(/script/i)
  })
})

describe('htmlToMarkdown', () => {
  it('roundtrips simple rich text', () => {
    const md = htmlToMarkdown('<p><strong>粗体</strong>与<em>斜体</em></p>')
    expect(md).toMatch(/\*\*粗体\*\*/)
    expect(md).toMatch(/\*斜体\*/)
  })
})
