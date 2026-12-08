import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = dirname(fileURLToPath(import.meta.url))
const primitive = readFileSync(join(dir, '../SdTextareaPrimitive.vue'), 'utf8')
const field = readFileSync(join(dir, '../../components/SdTextarea.vue'), 'utf8')
const tokens = readFileSync(join(dir, '../../styles/tokens.css'), 'utf8')
const plugins = readFileSync(join(dir, '../../createBuiltinPlugins.ts'), 'utf8')

describe('SdTextareaPrimitive · EP Textarea + 氚云深对齐', () => {
  it('is a source-owned textarea with sd classes', () => {
    expect(primitive).toMatch(/sd-textarea-wrap/)
    expect(primitive).toMatch(/class="sd-input sd-control sd-textarea"/)
  })

  it('covers EP Textarea surface: rows / autosize / resize / word-limit', () => {
    expect(primitive).toMatch(/autosize/)
    expect(primitive).toMatch(/resize/)
    expect(primitive).toMatch(/showWordLimit/)
    expect(primitive).toMatch(/clearable/)
    expect(primitive).toMatch(/syncAutosize/)
  })

  it('covers 氚云 AI voice via action + adapters', () => {
    expect(primitive).toMatch(/showVoice/)
    expect(primitive).toMatch(/name="mic"/)
    expect(field).toMatch(/aiVoice/)
    expect(field).toMatch(/fieldAdaptersKey/)
    expect(field).toMatch(/voiceInput/)
  })

  it('SdTextarea wires schema props into primitive', () => {
    expect(field).toMatch(/SdTextareaPrimitive/)
    expect(field).toMatch(/show-word-limit/)
    expect(field).toMatch(/show-voice/)
    expect(field).toMatch(/:autosize/)
    expect(field).toMatch(/:resize/)
  })

  it('builtin textarea plugin exposes editors', () => {
    expect(plugins).toMatch(/type: 'textarea'/)
    expect(plugins).toMatch(/autosize/)
    expect(plugins).toMatch(/aiVoice/)
    expect(plugins).toMatch(/showWordLimit/)
    expect(plugins).toMatch(/resize/)
  })

  it('toolbar styles exist for voice + clear', () => {
    expect(tokens).toMatch(/\.sd-textarea__toolbar/)
    expect(tokens).toMatch(/\.sd-textarea-wrap\.is-autosize/)
  })
})
