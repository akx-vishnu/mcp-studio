import type { JsonSchema, ValidationError } from './types'

const TYPE_CHECKS: Record<string, (v: unknown) => boolean> = {
  string: (v) => typeof v === 'string',
  number: (v) => typeof v === 'number' && Number.isFinite(v),
  integer: (v) => typeof v === 'number' && Number.isInteger(v),
  boolean: (v) => typeof v === 'boolean',
  array: (v) => Array.isArray(v),
  object: (v) => typeof v === 'object' && v !== null && !Array.isArray(v),
}

/** Parses a JSON Schema text, returning either the schema or a readable error. */
export function parseSchema(text: string): { ok: true; schema: JsonSchema } | { ok: false; error: string } {
  try {
    const value: unknown = JSON.parse(text)
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return { ok: false, error: 'Schema must be a JSON object' }
    }
    return { ok: true, schema: value as JsonSchema }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' }
  }
}

/**
 * Validates a value against the JSON Schema subset MCP tools use.
 * Supports type, properties, required, items, enum, numeric and string bounds,
 * and additionalProperties: false. Returns every problem found, not just the first.
 */
export function validate(schema: JsonSchema, value: unknown, path = '$'): ValidationError[] {
  const errors: ValidationError[] = []
  const push = (message: string) => errors.push({ path, message })

  if (schema.type) {
    const check = TYPE_CHECKS[schema.type]
    if (check && !check(value)) {
      push(`expected ${schema.type}, got ${describe(value)}`)
      return errors
    }
  }

  if (schema.enum && !schema.enum.some((option) => option === value)) {
    push(`must be one of ${schema.enum.map((o) => JSON.stringify(o)).join(', ')}`)
  }

  if (typeof value === 'number') {
    if (schema.minimum !== undefined && value < schema.minimum) push(`must be >= ${schema.minimum}`)
    if (schema.maximum !== undefined && value > schema.maximum) push(`must be <= ${schema.maximum}`)
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      push(`must be at least ${schema.minLength} characters`)
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      push(`must be at most ${schema.maxLength} characters`)
    }
  }

  if (Array.isArray(value) && schema.items) {
    value.forEach((item, index) => {
      errors.push(...validate(schema.items as JsonSchema, item, `${path}[${index}]`))
    })
  }

  if (TYPE_CHECKS.object(value) && !Array.isArray(value)) {
    const record = value as Record<string, unknown>
    for (const key of schema.required ?? []) {
      if (!(key in record)) errors.push({ path: `${path}.${key}`, message: 'is required' })
    }
    const properties = schema.properties ?? {}
    for (const [key, propSchema] of Object.entries(properties)) {
      if (key in record) errors.push(...validate(propSchema, record[key], `${path}.${key}`))
    }
    if (schema.additionalProperties === false) {
      for (const key of Object.keys(record)) {
        if (!(key in properties)) errors.push({ path: `${path}.${key}`, message: 'is not allowed' })
      }
    }
  }

  return errors
}

function describe(value: unknown): string {
  if (value === null) return 'null'
  if (Array.isArray(value)) return 'array'
  return typeof value
}
