import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = dirname(fileURLToPath(import.meta.url))
const primitive = readFileSync(join(dir, '../SdInputPrimitive.vue'), 'utf8')
const field = readFileSync(join(dir, '../../components/SdInput.vue'), 'utf8')
const tokens = readFileSync(join(dir, '../../styles/tokens.css'), 'utf8')
const plugins = readFileSync(join(dir, '../../createBuiltinPlugins.ts'), 'utf8')
const adapters = readFileSync(join(dir, '../../fieldAdapters.ts'), 'utf8')

describe('SdInputPrimitive · EP Input + 氚云深对齐', () => {
  it('is a source-owned primitive with sd-input class', () => {
    expect(primitive).toMatch(/class="sd-input sd-control"/)
    expect(primitive).toMatch(/sd-input-wrap/)
    expect(primitive).toMatch(/sd-input-group/)
    expect(primitive).toMatch(/clearable/)
    expect(primitive).toMatch(/circleX/)
  })

  it('covers EP Input surface incl. formatter/parser + group', () => {
    expect(primitive).toMatch(/prefixIcon/)
    expect(primitive).toMatch(/suffixIcon/)
    expect(primitive).toMatch(/prepend/)
    expect(primitive).toMatch(/append/)
    expect(primitive).toMatch(/showPassword/)
    expect(primitive).toMatch(/showWordLimit/)
    expect(primitive).toMatch(/formatter/)
    expect(primitive).toMatch(/parser/)
    expect(primitive).toMatch(/sd-input__eye/)
    expect(primitive).toMatch(/sd-input__count/)
  })

  it('covers 氚云 scan / AI voice actions', () => {
    expect(primitive).toMatch(/showScan/)
    expect(primitive).toMatch(/showVoice/)
    expect(primitive).toMatch(/name="scan"/)
    expect(primitive).toMatch(/name="mic"/)
    expect(field).toMatch(/scanInput/)
    expect(field).toMatch(/aiVoice/)
    expect(field).toMatch(/fieldAdaptersKey/)
    expect(adapters).toMatch(/fieldAdaptersKey/)
  })

  it('SdInput wires schema props into primitive', () => {
    expect(field).toMatch(/SdInputPrimitive/)
    expect(field).toMatch(/show-password/)
    expect(field).toMatch(/show-word-limit/)
    expect(field).toMatch(/show-scan/)
    expect(field).toMatch(/show-voice/)
    expect(field).toMatch(/prefix-icon/)
    expect(field).toMatch(/prepend/)
  })

  it('builtin input plugin exposes 氚云 + EP editors', () => {
    expect(plugins).toMatch(/showWordLimit/)
    expect(plugins).toMatch(/showPassword/)
    expect(plugins).toMatch(/scanInput/)
    expect(plugins).toMatch(/scanEditable/)
    expect(plugins).toMatch(/aiVoice/)
    expect(plugins).toMatch(/prefixIcon/)
    expect(plugins).toMatch(/prepend/)
  })

  it('control chrome is fully variable-driven + group styles exist', () => {
    expect(tokens).toMatch(/--sd-control-border-width/)
    expect(tokens).toMatch(/\.sd-input-group__prepend/)
    expect(tokens).toMatch(/\.sd-input__action/)
  })
})
