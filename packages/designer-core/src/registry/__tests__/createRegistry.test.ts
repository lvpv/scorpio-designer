/** 插件注册表单测：注册、覆盖、缺 component 报错 */
import { defineComponent } from 'vue'
import { describe, expect, it } from 'vitest'
import { createRegistry } from '../createRegistry'

const Stub = defineComponent({ name: 'Stub', template: '<div />' })
const Stub2 = defineComponent({ name: 'Stub2', template: '<span />' })

describe('createRegistry', () => {
  it('registers and gets by type', () => {
    const reg = createRegistry([
      {
        type: 'input',
        createDefault: () => ({ type: 'input', label: 'Input' }),
        component: Stub,
      },
    ])
    expect(reg.has('input')).toBe(true)
    expect(reg.get('input')?.component).toBeTruthy()
    expect(reg.types()).toEqual(['input'])
  })

  it('later plugin overwrites same type', () => {
    const reg = createRegistry()
    reg.use({
      type: 'input',
      createDefault: () => ({ type: 'input' }),
      component: Stub,
    })
    reg.use({
      type: 'input',
      createDefault: () => ({ type: 'input', label: 'Covered' }),
      component: Stub2,
    })
    expect(reg.get('input')?.createDefault().label).toBe('Covered')
    expect(reg.get('input')?.component).toBe(Stub2)
  })

  it('rejects missing component', () => {
    const reg = createRegistry()
    expect(() =>
      reg.register({
        type: 'x',
        createDefault: () => ({ type: 'x' }),
        component: undefined as never,
      }),
    ).toThrow(/component/)
  })
})
