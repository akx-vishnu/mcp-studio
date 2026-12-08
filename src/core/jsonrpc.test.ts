import { describe, expect, it } from 'vitest'
import { isValidToolName, toolCallResult, toolsCallRequest, toolsListResult } from './jsonrpc'
import { sampleServer } from './sample'

describe('toolsListResult', () => {
  it('emits MCP tool descriptors with an object input schema', () => {
    const result = toolsListResult(sampleServer) as { tools: Array<{ name: string; inputSchema: { type: string } }> }
    expect(result.tools).toHaveLength(sampleServer.tools.length)
    expect(result.tools.map((t) => t.name)).toEqual(['add_note', 'word_count', 'roll_dice'])
    for (const tool of result.tools) expect(tool.inputSchema.type).toBe('object')
  })

  it('does not leak handler source to clients', () => {
    expect(JSON.stringify(toolsListResult(sampleServer))).not.toContain('handler')
  })
})

describe('toolsCallRequest', () => {
  it('builds a JSON-RPC 2.0 tools/call request', () => {
    const req = toolsCallRequest(7, sampleServer.tools[1], { text: 'hi' })
    expect(req).toEqual({
      jsonrpc: '2.0',
      id: 7,
      method: 'tools/call',
      params: { name: 'word_count', arguments: { text: 'hi' } },
    })
  })
})

describe('toolCallResult', () => {
  it('wraps strings as-is', () => {
    expect(toolCallResult('done')).toEqual({ content: [{ type: 'text', text: 'done' }], isError: false })
  })

  it('pretty-prints objects and flags errors', () => {
    expect(toolCallResult({ a: 1 }, true)).toEqual({
      content: [{ type: 'text', text: '{\n  "a": 1\n}' }],
      isError: true,
    })
  })

  it('handles undefined output without throwing', () => {
    expect(toolCallResult(undefined)).toEqual({ content: [{ type: 'text', text: 'undefined' }], isError: false })
  })
})

describe('isValidToolName', () => {
  it.each([
    ['add_note', true],
    ['kebab-case-1', true],
    ['', false],
    ['has space', false],
    ['a'.repeat(65), false],
  ])('%s -> %s', (name, expected) => {
    expect(isValidToolName(name)).toBe(expected)
  })
})
