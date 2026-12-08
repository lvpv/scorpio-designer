import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 氚云「基础控件」：官方 builtins 必须齐全（含人员/部门）。
 * 日期：货架注册 `date` + `dateRange`；各自 props.picker ≡ EP type。
 */
const REQUIRED = [
  'input',
  'textarea',
  'date',
  'dateRange',
  'number',
  'money',
  'radio',
  'checkbox',
  'select',
  'dictSelect',
  'switch',
  'color',
  'rate',
  'iconSelect',
  'fileUpload',
  'imageUpload',
  'address',
  'location',
  'userSelect',
  'userMulti',
  'deptSelect',
  'deptMulti',
  'richText',
  'system',
  'seqNo',
  'createdBy',
  'ownerDept',
  'createdTime',
  'modifiedTime',
  'formula',
  'summary',
  'groupTitle',
  'description',
  'column',
  'tabs',
  'subTable',
] as const

/** 形态走 props.picker，不得再注册为独立货架 type */
const FORBIDDEN_DATE_SHELF = [
  'datetime',
  'month',
  'year',
  'week',
  'dateTimeRange',
  'daterange',
  'datetimerange',
] as const

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const plugins = readFileSync(join(root, 'createBuiltinPlugins.ts'), 'utf8')

describe('基础控件覆盖（含人员部门）', () => {
  it('registers every required builtin type', () => {
    for (const t of REQUIRED) {
      expect(plugins, `missing type ${t}`).toMatch(new RegExp(`type: '${t}'`))
    }
  })

  it('date + dateRange are two shelf controls; EP types live in props.picker', () => {
    expect(plugins).toMatch(/picker: 'date'/)
    expect(plugins).toMatch(/picker: 'daterange'/)
    expect(plugins).toMatch(/title: '日期范围'/)
    expect(plugins).toMatch(/startPlaceholder/)
    for (const t of FORBIDDEN_DATE_SHELF) {
      expect(plugins, `must not shelf-register ${t}`).not.toMatch(
        new RegExp(`type: '${t}'`),
      )
    }
  })

  it('registers 人员/部门 with org props', () => {
    expect(plugins).toMatch(/title: '人员单选'/)
    expect(plugins).toMatch(/title: '人员多选'/)
    expect(plugins).toMatch(/title: '部门单选'/)
    expect(plugins).toMatch(/title: '部门多选'/)
    expect(plugins).toMatch(/selectScopeIds/)
    expect(plugins).toMatch(/selectScopeIncludeChildren/)
    expect(plugins).toMatch(/fillMap/)
    expect(plugins).toMatch(/allowViewData/)
  })
})
