import { describe, expect, it } from 'vitest'
import { builtinDateShortcuts } from '../dateShortcuts'

describe('builtinDateShortcuts', () => {
  const now = new Date(2026, 10, 24, 15, 30, 45) // 2026-11-24

  it('date: 今天/昨天/一周前', () => {
    const list = builtinDateShortcuts('date', now)
    expect(list.map((x) => x.text)).toEqual(['今天', '昨天', '一周前'])
    expect(list[0].value).toBe('2026-11-24')
    expect(list[1].value).toBe('2026-11-23')
    expect(list[2].value).toBe('2026-11-17')
  })

  it('daterange: 最近 7 天含今天', () => {
    const list = builtinDateShortcuts('daterange', now)
    const week = list.find((x) => x.text === '最近 7 天')
    expect(week?.value).toEqual(['2026-11-18', '2026-11-24'])
  })

  it('datetime includes 此刻', () => {
    const list = builtinDateShortcuts('datetime', now)
    expect(list.some((x) => x.text === '此刻')).toBe(true)
    expect(list.find((x) => x.text === '此刻')?.value).toBe(
      '2026-11-24 15:30:45',
    )
  })
})
