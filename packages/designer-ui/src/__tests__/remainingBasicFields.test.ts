import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

describe('剩余基础控件深对齐 · Switch/Radio/Checkbox', () => {
  it('Switch：Reka + 氚云文案 + readonly + 非布尔取值', () => {
    expect(read('primitives/SdSwitchPrimitive.vue')).toMatch(/from '\.\.\/shadcn'/)
    expect(read('primitives/SdSwitchPrimitive.vue')).toMatch(/onText/)
    expect(read('primitives/SdSwitchPrimitive.vue')).toMatch(/readonly/)
    expect(read('components/SdSwitch.vue')).toMatch(/checkedText/)
    expect(read('components/SdSwitch.vue')).toMatch(/activeText/)
    expect(read('components/SdSwitch.vue')).toMatch(/activeValue/)
    expect(read('components/SdSwitch.vue')).toMatch(/inactiveValue/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/checkedText: '是'/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/'activeValue'/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/'inactiveValue'/)
  })

  it('Radio/Checkbox：direction + colorful + optionStyle + Reka', () => {
    expect(read('primitives/SdRadioGroupPrimitive.vue')).toMatch(/colorful/)
    expect(read('primitives/SdRadioGroupPrimitive.vue')).toMatch(/direction/)
    expect(read('primitives/SdRadioGroupPrimitive.vue')).toMatch(/optionStyle/)
    expect(read('components/SdRadio.vue')).toMatch(/SdRadioGroupPrimitive/)
    expect(read('components/SdRadio.vue')).toMatch(/optionStyle/)
    expect(read('components/SdCheckboxField.vue')).toMatch(/SdCheckboxGroupPrimitive/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/colorful: false/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/optionStyle: 'default'/)
    expect(read('styles/tokens.css')).toMatch(/\.sd-radio-group\.is-button/)
    expect(read('styles/tokens.css')).toMatch(/\.sd-radio-group\.is-border/)
  })
})

describe('剩余基础控件深对齐 · Upload', () => {
  it('maxCount/maxSize/accept + drag/autoUpload + 宿主 upload 钩子', () => {
    const p = read('primitives/SdUploadPrimitive.vue')
    expect(p).toMatch(/fieldAdaptersKey/)
    expect(p).toMatch(/missingAdapterHint\('upload'\)/)
    expect(p).toMatch(/onDrop/)
    expect(p).toMatch(/size-reject|maxSize/)
    expect(p).toMatch(/enableCamera/)
    expect(p).toMatch(/autoUpload/)
    expect(p).toMatch(/drag\?:/)
    expect(read('components/SdFileUpload.vue')).toMatch(/maxCount/)
    expect(read('components/SdFileUpload.vue')).toMatch(/autoUpload/)
    expect(read('components/SdImageUpload.vue')).toMatch(/enableCamera/)
    expect(read('components/SdImageUpload.vue')).toMatch(/:drag="drag"/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/'drag'/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/'autoUpload'/)
  })
})

describe('剩余基础控件深对齐 · Address/Location', () => {
  it('Address：level 1～4 + 详细地址 + Cascader + 可搜索默认开', () => {
    const a = read('components/SdAddress.vue')
    expect(a).toMatch(/level/)
    expect(a).toMatch(/showDetail/)
    expect(a).toMatch(/SdCascaderPrimitive/)
    expect(a).toMatch(/:level="level"/)
    expect(a).toMatch(/filterable !== false/)
    expect(a).not.toMatch(/Math\.min\(3, level\)/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/filterable:\s*true/)
    expect(read('regionData.ts')).toMatch(/东华门街道/)
  })

  it('Location：pickLocation 钩子', () => {
    const loc = read('components/SdLocation.vue')
    expect(loc).toMatch(/fieldAdaptersKey/)
    expect(loc).toMatch(/pickLocation/)
    expect(loc).toMatch(/missingAdapterHint/)
  })
})

describe('剩余基础控件深对齐 · groupTitle/description', () => {
  it('groupTitle alignment + description markdown', () => {
    expect(read('components/SdGroupTitle.vue')).toMatch(/alignment/)
    expect(read('components/SdDescription.vue')).toMatch(/renderMarkdown/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/'alignment'/)
    expect(read('createBuiltinPlugins.ts')).toMatch(/contentFormat:\s*'markdown'/)
    expect(read('styles/tokens.css')).toMatch(/sd-group-title--center/)
    expect(read('primitives/SdMarkdownEditor.vue')).toMatch(/tiptap/i)
  })
})
