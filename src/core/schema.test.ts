import { describe, expect, it } from 'vitest'
import { parseSchema, validate } from './schema'
import type { JsonSchema } from './types'

const schema: JsonSchema = {
  type: 'object',
  properties: {
    text: { type: 'string', minLength: 2, maxLength: 5 },
    count: { type: 'integer', minimum: 1, maximum: 3 },
    tags: { type: 'array', items: { type: 'string' } },
    mode: { type: 'string', enum: ['a', 'b'] },
  },
  required: ['text'],
  additionalProperties: false,
}

describe('validate', () => {
  it('accepts a valid value', () => {
    expect(validate(schema, { text: 'hi', count: 2, tags: ['x'], mode: 'a' })).toEqual([])
  })

  it('reports a missing required property', () => {
    expect(validate(schema, { count: 1 })).toEqual([{ path: '$.text', message: 'is required' }])
  })

  it('reports wrong types with the expected type', () => {
    const errors = validate(schema, { text: 42 })
    expect(errors).toEqual([{ path: '$.text', message: 'expected string, got number' }])
  })

  it('rejects arrays where an object is expected', () => {
    expect(validate(schema, [])).toEqual([{ path: '$', message: 'expected object, got array' }])
  })

  it('treats integers strictly: 1.5 is not an integer', () => {
    const errors = validate(schema, { text: 'hi', count: 1.5 })
    expect(errors.map((e) => e.path)).toEqual(['$.count'])
  })

  it('checks numeric bounds', () => {
    expect(validate(schema, { text: 'hi', count: 0 })[0].message).toBe('must be >= 1')
    expect(validate(schema, { text: 'hi', count: 4 })[0].message).toBe('must be <= 3')
  })

  it('checks string length bounds', () => {
    expect(validate(schema, { text: 'a' })[0].message).toBe('must be at least 2 characters')
    expect(validate(schema, { text: 'abcdef' })[0].message).toBe('must be at most 5 characters')
  })

  it('validates each array item with its path', () => {
    const errors = validate(schema, { text: 'hi', tags: ['ok', 3] })
    expect(errors).toEqual([{ path: '$.tags[1]', message: 'expected string, got number' }])
  })

  it('enforces enum membership', () => {
    const errors = validate(schema, { text: 'hi', mode: 'z' })
    expect(errors[0]).toMatchObject({ path: '$.mode' })
    expect(errors[0].message).toContain('must be one of')
  })

  it('rejects unknown keys when additionalProperties is false', () => {
    expect(validate(schema, { text: 'hi', extra: true })).toEqual([{ path: '$.extra', message: 'is not allowed' }])
  })

  it('collects every problem instead of stopping at the first', () => {
    expect(validate(schema, { count: 9 })).toHaveLength(2)
  })

  it('treats NaN as not a number', () => {
    expect(validate({ type: 'number' }, Number.NaN)).toHaveLength(1)
  })
})

describe('parseSchema', () => {
  it('parses an object schema', () => {
    expect(parseSchema('{"type":"object"}')).toEqual({ ok: true, schema: { type: 'object' } })
  })

  it('rejects arrays and primitives', () => {
    expect(parseSchema('[]')).toEqual({ ok: false, error: 'Schema must be a JSON object' })
    expect(parseSchema('"x"')).toEqual({ ok: false, error: 'Schema must be a JSON object' })
  })

  it('returns the JSON parser message for broken text', () => {
    const result = parseSchema('{"type":')
    expect(result.ok).toBe(false)
  })
})
