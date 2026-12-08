import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = dirname(fileURLToPath(import.meta.url))
const primitive = readFileSync(join(dir, '../SdNumberPrimitive.vue'), 'utf8')
const field = readFileSync(join(dir, '../../components/SdNumber.vue'), 'utf8')
const tokens = readFileSync(join(dir, '../../styles/tokens.css'), 'utf8')
const plugins = readFileSync(join(dir, '../../createBuiltinPlugins.ts'), 'utf8')

describe('SdNumberPrimitive · EP InputNumber + 氚云深对齐', () => {
  it('is a real stepper control, not bare type=number', () => {
    expect(primitive).toMatch(/sd-number__controls/)
    expect(primitive).toMatch(/stepBy/)
    expect(primitive).not.toMatch(/type="number"/)
    expect(primitive).toMatch(/inputmode="decimal"/)
  })

  it('covers EP InputNumber surface', () => {
    expect(primitive).toMatch(/stepStrictly/)
    expect(primitive).toMatch(/precision/)
    expect(primitive).toMatch(/controls/)
    expect(primitive).toMatch(/valueOnClear/)
    expect(primitive).toMatch(/min/)
    expect(primitive).toMatch(/max/)
    expect(primitive).toMatch(/clearable/)
  })

  it('supports EP controls-position both (left − / right +)', () => {
    expect(primitive).toMatch(/controls-both/)
    expect(primitive).toMatch(/sd-number__side-btn--dec/)
    expect(primitive).toMatch(/sd-number__side-btn--inc/)
    expect(tokens).toMatch(/\.sd-number__side-btn/)
  })

  it('covers 氚云 thousandSeparator + precision', () => {
    expect(primitive).toMatch(/thousandSeparator/)
    expect(field).toMatch(/thousandSeparator/)
    expect(field).toMatch(/precision/)
  })

  it('SdNumber wires schema into primitive', () => {
    expect(field).toMatch(/SdNumberPrimitive/)
    expect(field).toMatch(/:step/)
    expect(field).toMatch(/thousand-separator/)
    expect(field).toMatch(/step-strictly/)
    expect(field).toMatch(/value-on-clear/)
    expect(field).toMatch(/valueOnClear/)
  })

  it('builtin number plugin exposes editors', () => {
    expect(plugins).toMatch(/type: 'number'/)
    expect(plugins).toMatch(/thousandSeparator/)
    expect(plugins).toMatch(/precision/)
    expect(plugins).toMatch(/stepStrictly/)
    expect(plugins).toMatch(/valueOnClear/)
  })

  it('number chrome styles exist', () => {
    expect(tokens).toMatch(/\.sd-number__controls/)
    expect(tokens).toMatch(/\.sd-number__btn/)
  })
})
