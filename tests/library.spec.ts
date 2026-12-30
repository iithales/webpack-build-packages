import { mount } from '@vue/test-utils'
import NovaPlus, { CodeXpert, JsonForm, JsonVirtualTable } from '../packages'
import { clone, equals, omit, once, pick, range } from '../packages/utils'

describe('nova-plus-webpack plugin', () => {
  it('registers vxe-table and every public component', () => {
    const app = {
      use: jest.fn(),
      component: jest.fn(),
    }

    NovaPlus.install(app as never)

    expect(app.use).toHaveBeenCalledTimes(1)
    expect(app.component).toHaveBeenCalledWith('CodeXpert', CodeXpert)
    expect(app.component).toHaveBeenCalledWith(
      'JsonVirtualTable',
      JsonVirtualTable,
    )
    expect(app.component).toHaveBeenCalledWith('JsonForm', JsonForm)
  })

  it('mounts JsonForm placeholder component cleanly', () => {
    const wrapper = mount(JsonForm)
    expect(wrapper.text()).toContain('开发中')
  })
})

describe('packages/utils helpers', () => {
  it('supports once, clone, range, omit, pick, and equals', () => {
    const spy = jest.fn((x: number) => x * 2)
    const runOnce = once(spy)
    expect(runOnce(3)).toBe(6)
    expect(runOnce(9)).toBe(6)
    expect(spy).toHaveBeenCalledTimes(1)

    const source = { a: 1, b: { c: 2 }, d: 3 }
    const copied = clone(source)
    expect(copied).toEqual(source)
    expect(copied).not.toBe(source)
    expect(equals(source, copied)).toBe(true)

    expect(range(1, 5)).toEqual([1, 2, 3, 4])
    expect(omit(['d'], source)).toEqual({ a: 1, b: { c: 2 } })
    expect(pick(['a', 'd'], source)).toEqual({ a: 1, d: 3 })
  })
})
