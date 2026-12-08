import { describe, expect, it } from 'vitest'
import { SCHEMA_VERSION, type FormSchema } from '@scorpio/designer-core'
import {
  collectDataViewerIds,
  collectPersonVisibility,
} from './personVisibility'

describe('collectPersonVisibility', () => {
  it('collects main + subTable allowViewData viewers', () => {
    const schema: FormSchema = {
      schemaVersion: SCHEMA_VERSION,
      code: 'D1',
      fieldSeq: 3,
      fields: [
        {
          code: 'owner',
          type: 'userSelect',
          label: '负责人',
          props: { allowViewData: true },
        },
        {
          code: 'Dsub',
          type: 'subTable',
          label: '明细',
          props: {},
          children: [
            {
              code: 'member',
              type: 'userMulti',
              label: '成员',
              props: { allowViewData: true },
            },
          ],
        },
      ],
    }
    const values = {
      owner: { id: 'u1', name: '张三', kind: 'user' },
      Dsub: [
        {
          member: [
            { id: 'u2', name: '李四', kind: 'user' },
            { id: 'u3', name: '王五', kind: 'user' },
          ],
        },
      ],
    }
    const rules = collectPersonVisibility(schema, values)
    expect(rules).toHaveLength(2)
    expect(rules[0].viewers.map((v) => v.id)).toEqual(['u1'])
    expect(rules[1].subTableCode).toBe('Dsub')
    expect(rules[1].viewers.map((v) => v.id)).toEqual(['u2', 'u3'])
    expect(collectDataViewerIds(schema, values).sort()).toEqual([
      'u1',
      'u2',
      'u3',
    ])
  })

  it('skips fields without allowViewData', () => {
    const schema: FormSchema = {
      schemaVersion: SCHEMA_VERSION,
      code: 'D2',
      fieldSeq: 1,
      fields: [
        {
          code: 'owner',
          type: 'userSelect',
          label: '负责人',
          props: { allowViewData: false },
        },
      ],
    }
    expect(
      collectPersonVisibility(schema, {
        owner: { id: 'u1', name: '张三', kind: 'user' },
      }),
    ).toEqual([])
  })
})
