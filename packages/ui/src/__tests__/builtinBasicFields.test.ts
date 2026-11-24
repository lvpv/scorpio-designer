import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const src = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), '../createBuiltinPlugins.ts'),
  'utf8',
)

/** 氚云「基础控件」通用项（人员/部门不进核心）+ 布局通用项 */
const EXPECTED_TYPES = [
  'input',
  'textarea',
  'date',
  'number',
  'radio',
  'checkbox',
  'select',
  'switch',
  'fileUpload',
  'imageUpload',
  'address',
  'location',
  'groupTitle',
  'description',
  'column',
  'tabs',
]

describe('builtin basic fields · 氚云基础对照', () => {
  it('registers all expected official types', () => {
    for (const type of EXPECTED_TYPES) {
      expect(src).toMatch(new RegExp(`type:\\s*'${type}'`))
    }
  })

  it('does not put org/user business fields into core builtins', () => {
    expect(src).not.toMatch(/type:\s*'userSelect'/)
    expect(src).not.toMatch(/type:\s*'orgTreeSelect'/)
    expect(src).not.toMatch(/type:\s*'userMulti'/)
    expect(src).not.toMatch(/type:\s*'orgMulti'/)
  })
})
