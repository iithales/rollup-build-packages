import { describe, expect, it, vi } from 'vitest'
import NovaPlus, { CodeXpert, JsonForm, JsonVirtualTable } from '../packages'

describe('nova-plus-rollup plugin', () => {
  it('registers vxe-table and every public component', () => {
    const app = {
      use: vi.fn(),
      component: vi.fn(),
    }

    NovaPlus.install(app as never)

    expect(app.use).toHaveBeenCalledTimes(1)
    expect(app.component).toHaveBeenCalledTimes(3)
    expect(app.component).toHaveBeenCalledWith('CodeXpert', CodeXpert)
    expect(app.component).toHaveBeenCalledWith('JsonVirtualTable', JsonVirtualTable)
    expect(app.component).toHaveBeenCalledWith('JsonForm', JsonForm)
  })

  it('exposes public components as both named exports and default export properties', () => {
    expect(NovaPlus.CodeXpert).toBe(CodeXpert)
    expect(NovaPlus.JsonVirtualTable).toBe(JsonVirtualTable)
    expect(NovaPlus.JsonForm).toBe(JsonForm)
    expect(CodeXpert.name).toBe('CodeXpert')
    expect(JsonVirtualTable.name).toBe('JsonVirtualTable')
    expect(JsonForm.name).toBe('JsonForm')
  })
})
