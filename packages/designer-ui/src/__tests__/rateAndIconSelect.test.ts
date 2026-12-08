import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  defaultIconSelectNames,
  resolveIconSelectNames,
} from '../iconSelectCatalog'
import { hasIcon } from '../icons/registry'
import {
  RATE_CATEGORY_OPTIONS,
  RATE_ICON_OPTIONS,
  defaultRateIconNames,
  isRateIconName,
  normalizeRateIcon,
  rateCategoryText,
  rateIconGlyph,
} from '../rateCatalog'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const plugins = readFileSync(join(root, 'createBuiltinPlugins.ts'), 'utf8')

describe('rate + iconSelect builtins', () => {
  it('registers shelf plugins with key props', () => {
    expect(plugins).toMatch(/type: 'rate'/)
    expect(plugins).toMatch(/title: '评分'/)
    expect(plugins).toMatch(/icon: 'star'/)
    expect(plugins).toMatch(/category: ''/)
    expect(plugins).toMatch(/allowHalf/)
    expect(plugins).toMatch(/showScore/)
    expect(plugins).toMatch(/type: 'iconSelect'/)
    expect(plugins).toMatch(/title: '图标选择'/)
    expect(plugins).toMatch(/searchable: true/)
  })

  it('exposes curated selectable icons', () => {
    const names = defaultIconSelectNames()
    expect(names.length).toBeGreaterThan(8)
    expect(names.every((n) => hasIcon(n))).toBe(true)
    expect(hasIcon('star')).toBe(true)
    expect(hasIcon('rate')).toBe(true)
    expect(hasIcon('iconSelect')).toBe(true)
    expect(resolveIconSelectNames('star,heart,missing')).toEqual([
      'star',
      'heart',
    ])
  })

  it('rate icons follow DingTalk preset', () => {
    const rate = defaultRateIconNames()
    expect(rate).toEqual([
      'star',
      'number',
      'heart',
      'thumbsUp',
      'flame',
      'smile',
      'zap',
      'flower',
    ])
    expect(RATE_ICON_OPTIONS).toHaveLength(8)
    expect(isRateIconName('star')).toBe(true)
    expect(isRateIconName('check')).toBe(false)
    expect(normalizeRateIcon('missing')).toBe('star')
    expect(rateIconGlyph('number')).toBe('rateNumber')
    expect(hasIcon('rateNumber')).toBe(true)
    expect(hasIcon('thumbsUp')).toBe(true)
    expect(hasIcon('flame')).toBe(true)
    expect(hasIcon('smile')).toBe(true)
    expect(hasIcon('zap')).toBe(true)
    expect(hasIcon('flower')).toBe(true)
  })

  it('rate categories match DingTalk labels', () => {
    expect(RATE_CATEGORY_OPTIONS.map((o) => o.label)).toEqual([
      '无',
      '满意度',
      '可能性',
      '认同度',
      '重要性',
      '愿意度',
      '符合度',
    ])
    expect(rateCategoryText('satisfaction', 1, 5)).toBe('非常不满意')
    expect(rateCategoryText('satisfaction', 3, 5)).toBe('一般')
    expect(rateCategoryText('satisfaction', 5, 5)).toBe('非常满意')
    expect(rateCategoryText('', 3, 5)).toBe('')
    expect(rateCategoryText('satisfaction', 0, 5)).toBe('')
  })
})
