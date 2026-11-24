/**
 * 日期快捷项 · 对齐 Element Plus DatePicker `shortcuts`
 * 内置常用项；宿主可通过 props.shortcutItems 覆盖（schema 侧用内置开关即可）
 */
import { toIsoWeekString, toYmd, todayYmd, type DatePickerKind } from './dateFormat'

export type DateShortcutValue = string | [string, string]

export type DateShortcutItem = {
  text: string
  value: DateShortcutValue
}

function shiftDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  d.setDate(d.getDate() + days)
  return d
}

function ymdOf(d: Date): string {
  return toYmd(d.getFullYear(), d.getMonth() + 1, d.getDate())
}

function startOfMonth(d = new Date()): string {
  return toYmd(d.getFullYear(), d.getMonth() + 1, 1)
}

function endOfMonth(d = new Date()): string {
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0)
  return ymdOf(last)
}

/** 按 picker 返回内置快捷项（空 = 该类型不展示侧栏） */
export function builtinDateShortcuts(
  picker: DatePickerKind,
  now = new Date(),
): DateShortcutItem[] {
  const today = todayYmd(now)
  const yesterday = ymdOf(shiftDays(now, -1))
  const weekAgo = ymdOf(shiftDays(now, -7))

  switch (picker) {
    case 'date':
      return [
        { text: '今天', value: today },
        { text: '昨天', value: yesterday },
        { text: '一周前', value: weekAgo },
      ]
    case 'datetime': {
      const hh = String(now.getHours()).padStart(2, '0')
      const mm = String(now.getMinutes()).padStart(2, '0')
      const ss = String(now.getSeconds()).padStart(2, '0')
      return [
        { text: '今天', value: `${today} 00:00:00` },
        { text: '此刻', value: `${today} ${hh}:${mm}:${ss}` },
      ]
    }
    case 'month':
      return [
        {
          text: '本月',
          value: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
        },
      ]
    case 'year':
      return [{ text: '今年', value: String(now.getFullYear()) }]
    case 'week': {
      const iso = toIsoWeekString(
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate(),
      )
      return [{ text: '本周', value: iso }]
    }
    case 'daterange':
      return [
        { text: '最近 7 天', value: [ymdOf(shiftDays(now, -6)), today] },
        { text: '最近 30 天', value: [ymdOf(shiftDays(now, -29)), today] },
        { text: '本月', value: [startOfMonth(now), endOfMonth(now)] },
      ]
    case 'datetimerange':
      return [
        {
          text: '最近 7 天',
          value: [`${ymdOf(shiftDays(now, -6))} 00:00:00`, `${today} 23:59:59`],
        },
        {
          text: '本月',
          value: [`${startOfMonth(now)} 00:00:00`, `${endOfMonth(now)} 23:59:59`],
        },
      ]
    case 'monthrange': {
      const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      return [{ text: '本月', value: [ym, ym] }]
    }
    case 'yearrange': {
      const y = String(now.getFullYear())
      return [{ text: '今年', value: [y, y] }]
    }
    default:
      return []
  }
}
