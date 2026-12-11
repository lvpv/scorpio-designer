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

  it('keeps lists as markdown lists', () => {
    const md = htmlToMarkdown('<ul><li><p>甲</p></li><li><p>乙</p></li></ul>')
    expect(md).toMatch(/-\s*甲/)
    expect(md).toMatch(/-\s*乙/)
  })

  it('keeps links as markdown links', () => {
    const md = htmlToMarkdown(
      '<p><a href="https://example.com">文档</a></p>',
    )
    expect(md).toContain('[文档](https://example.com)')
  })

  it('keeps tip tap tables as html and strips cell hr', () => {
    const md = htmlToMarkdown(
      '<table><tbody><tr><th><p>A</p></th></tr><tr><td><p>B</p><hr></td></tr></tbody></table>',
    )
    expect(md).toContain('<table>')
    expect(md).toContain('A')
    expect(md).toContain('B')
    expect(md).not.toContain('<hr')
  })
})
