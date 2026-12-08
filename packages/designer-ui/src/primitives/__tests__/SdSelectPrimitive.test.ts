import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const dir = dirname(fileURLToPath(import.meta.url))
const primitive = readFileSync(join(dir, '../SdSelectPrimitive.vue'), 'utf8')
const field = readFileSync(join(dir, '../../components/SdSelect.vue'), 'utf8')
const shadcn = readFileSync(join(dir, '../../shadcn/Select.vue'), 'utf8')
const plugins = readFileSync(join(dir, '../../createBuiltinPlugins.ts'), 'utf8')
const tokens = readFileSync(join(dir, '../../styles/tokens.css'), 'utf8')

describe('SdSelectPrimitive · Reka Select + 氚云/EP', () => {
  it('uses Reka Select via shadcn layer', () => {
    expect(shadcn).toMatch(/from 'reka-ui'/)
    expect(shadcn).toMatch(/SelectRoot/)
    expect(primitive).toMatch(/from '\.\.\/shadcn'/)
    expect(primitive).toMatch(/SelectPortal|SelectContent/)
  })

  it('covers EP filterable + clearable + Teleport/Portal', () => {
    expect(primitive).toMatch(/filterable/)
    expect(primitive).toMatch(/clearable/)
    expect(primitive).toMatch(/SelectPortal/)
  })

  it('covers 氚云 colorful', () => {
    expect(primitive).toMatch(/colorful/)
    expect(primitive).toMatch(/sd-select__badge/)
    expect(field).toMatch(/colorful/)
  })

  it('SdSelect wires schema props', () => {
    expect(field).toMatch(/SdSelectPrimitive/)
    expect(field).toMatch(/:filterable/)
    expect(field).toMatch(/:colorful/)
  })

  it('builtin select plugin exposes editors', () => {
    expect(plugins).toMatch(/type: 'select'/)
    expect(plugins).toMatch(/filterable/)
    expect(plugins).toMatch(/colorful/)
  })

  it('panel z-index pierces designer chrome', () => {
    expect(tokens).toMatch(/z-index:\s*2600/)
  })

  it('maps empty option value for Reka SelectItem (no value="")', () => {
    expect(primitive).toMatch(/EMPTY_VALUE|__sd_empty__/)
    expect(primitive).toMatch(/toItemValue|fromItemValue/)
  })
})
