import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const src = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../dragMirror.ts'),
  'utf8',
)
const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../../styles/dnd.css'),
  'utf8',
)

describe('dragMirror · keep shelf drag simple', () => {
  it('only resizes canvas field mirror, never shelf panel__drag', () => {
    expect(src).toMatch(/canvasMirrorEl/)
    expect(src).toMatch(/panel__drag/)
    expect(src).toMatch(/return null/)
    expect(src).not.toMatch(/cleanupShelfDragArtifacts/)
    expect(src).not.toMatch(/resetShelfItemInlineSize/)
  })

  it('never touches left/top (Sortable owns cursor tracking)', () => {
    expect(src).not.toMatch(/style\.left/)
    expect(src).not.toMatch(/style\.top/)
    expect(src).toMatch(/style\.width/)
  })

  it('does not lock shelf floating tile width/height in CSS', () => {
    expect(css).toMatch(/\.panel__drag/)
    expect(css).not.toMatch(
      /\.panel__drag[\s\S]{0,200}width:\s*\d+px\s*!important/,
    )
    expect(css).not.toMatch(
      /body\s*>\s*\.panel__drag[\s\S]{0,200}width:\s*\d+px\s*!important/,
    )
  })

  it('canvas ghost still expands via CSS', () => {
    expect(css).toMatch(
      /\.control-container__draggable\s*>\s*\.panel__ghost/,
    )
    expect(css).toMatch(/min-height:\s*72px\s*!important/)
  })
})
