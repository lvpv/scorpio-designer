import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * 氚云「基础控件」− 人员/部门：官方 builtins 必须齐全。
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
  'fileUpload',
  'imageUpload',
  'address',
  'location',
  'richText',
  'system',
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

const FORBIDDEN = ['userSelect', 'userMulti', 'orgTreeSelect', 'orgMulti'] as const

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const plugins = readFileSync(join(root, 'createBuiltinPlugins.ts'), 'utf8')

describe('基础控件覆盖（除人员部门）', () => {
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

  it('does not register 人员/部门 as core builtins', () => {
    for (const t of FORBIDDEN) {
      expect(plugins).not.toMatch(new RegExp(`type: '${t}'`))
    }
  })
})
