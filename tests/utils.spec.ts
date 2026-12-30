import { describe, expect, it, vi } from 'vitest'
import { __assignDefaultProperty, clone, equals, omit, once, pick, range } from '@/utils'

describe('packages/utils', () => {
  it('once invokes the wrapped function only one time', () => {
    const spy = vi.fn((x: number) => x * 2)
    const runOnce = once(spy)

    expect(runOnce(5)).toBe(10)
    expect(runOnce(99)).toBe(10)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('clone deep-copies nested objects and arrays', () => {
    const source = { nested: { list: [1, 2, 3] } }
    const copy = clone(source)

    expect(copy).toEqual(source)
    expect(copy).not.toBe(source)
    expect(copy.nested).not.toBe(source.nested)
  })

  it('range generates half-open numeric ranges and throws on invalid input', () => {
    expect(range(1, 5)).toEqual([1, 2, 3, 4])
    expect(range(5, 5)).toEqual([])
    expect(() => range('1', 5)).toThrow(TypeError)
  })

  it('omit and pick filter object keys', () => {
    const obj = { a: 1, b: 2, c: 3 }
    expect(omit(['b'], obj)).toEqual({ a: 1, c: 3 })
    expect(pick(['a', 'c'], obj)).toEqual({ a: 1, c: 3 })
  })

  it('equals performs structural equality comparison', () => {
    expect(equals({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true)
    expect(equals({ a: 1 }, { a: 2 })).toBe(false)
  })

  it('__assignDefaultProperty merges overrides without mutating defaults', () => {
    const defaults = { language: 'cpp', automaticLayout: true }
    const merged = __assignDefaultProperty(defaults, { language: 'typescript' })

    expect(merged).toEqual({ language: 'typescript', automaticLayout: true })
    expect(defaults.language).toBe('cpp')
  })
})
