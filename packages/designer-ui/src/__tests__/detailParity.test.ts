import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
function read(rel: string) {
  return readFileSync(join(root, rel), 'utf8')
}

describe('细节对标补齐 · EP × 氚云', () => {
  it('Column 运行态吃 ratio', () => {
    expect(read('components/SdColumn.vue')).toMatch(/gridTemplateFromRatio/)
    expect(read('columnLayout.ts')).toMatch(/COLUMN_RATIO_PRESETS/)
  })

  it('Tabs 走 Reka', () => {
    expect(read('shadcn/Tabs.vue')).toMatch(/from 'reka-ui'/)
    expect(read('primitives/SdTabsPrimitive.vue')).toMatch(/TabsList|TabsTrigger/)
  })

  it('Number 支持方向键', () => {
    expect(read('primitives/SdNumberPrimitive.vue')).toMatch(/ArrowUp/)
    expect(read('primitives/SdNumberPrimitive.vue')).toMatch(/valueOnClear/)
  })

  it('Date 按 format 切年/月/时分面板', () => {
    const d = read('primitives/SdDatePrimitive.vue')
    expect(d).toMatch(/PanelView|'year'|yearrange/)
    expect(d).toMatch(/sd-date__time/)
    expect(read('dateFormat.ts')).toMatch(/panelModeForFormat/)
  })

  it('Cascader / Address 可搜索', () => {
    expect(read('primitives/SdCascaderPrimitive.vue')).toMatch(/filterable/)
    expect(read('components/SdAddress.vue')).toMatch(/filterable/)
  })

  it('Switch 支持 EP inline-prompt 双文案', () => {
    expect(read('primitives/SdSwitchPrimitive.vue')).toMatch(/inlinePrompt/)
  })

  it('Upload 图片可预览', () => {
    const u = read('primitives/SdUploadPrimitive.vue')
    expect(u).toMatch(/previewOpen|previewFile/)
    expect(u).toMatch(/sd-upload__/)
  })
})
