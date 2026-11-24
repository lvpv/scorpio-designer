import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

describe('shadcn layer · reka-ui + 氚云/EP 产品属性', () => {
  it('shadcn wrappers import reka-ui', () => {
    expect(read('shadcn/RadioGroup.vue')).toMatch(/from 'reka-ui'/)
    expect(read('shadcn/Checkbox.vue')).toMatch(/from 'reka-ui'/)
    expect(read('shadcn/Switch.vue')).toMatch(/from 'reka-ui'/)
    expect(read('shadcn/Select.vue')).toMatch(/from 'reka-ui'/)
    expect(read('shadcn/Popover.vue')).toMatch(/from 'reka-ui'/)
    expect(read('shadcn/Tabs.vue')).toMatch(/from 'reka-ui'/)
    expect(read('shadcn/CheckboxGroup.vue')).toMatch(/CheckboxGroupRoot/)
  })

  it('field primitives compose shadcn layer', () => {
    expect(read('primitives/SdRadioGroupPrimitive.vue')).toMatch(/from '\.\.\/shadcn'/)
    expect(read('primitives/SdCheckboxGroupPrimitive.vue')).toMatch(/from '\.\.\/shadcn'/)
    expect(read('primitives/SdSwitchPrimitive.vue')).toMatch(/from '\.\.\/shadcn'/)
    expect(read('primitives/SdSelectPrimitive.vue')).toMatch(/from '\.\.\/shadcn'/)
    expect(read('primitives/SdTabsPrimitive.vue')).toMatch(/from '\.\.\/shadcn'/)
  })

  it('aligns 氚云/EP product props', () => {
    expect(read('primitives/SdRadioGroupPrimitive.vue')).toMatch(/colorful/)
    expect(read('primitives/SdUploadPrimitive.vue')).toMatch(/maxSize/)
    expect(read('primitives/SdUploadPrimitive.vue')).toMatch(/enableCamera/)
    expect(read('primitives/SdUploadPrimitive.vue')).toMatch(/选择文件/)
    expect(read('components/SdAddress.vue')).toMatch(/请选择省/)
    expect(read('primitives/SdSwitchPrimitive.vue')).toMatch(/onText/)
  })
})
