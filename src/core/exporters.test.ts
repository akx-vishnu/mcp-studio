import { describe, expect, it } from 'vitest'
import { claudeDesktopConfig, serverScaffold } from './exporters'
import { sampleServer } from './sample'

describe('claudeDesktopConfig', () => {
  it('produces a valid mcpServers entry keyed by server name', () => {
    const parsed = JSON.parse(claudeDesktopConfig(sampleServer))
    expect(parsed.mcpServers['notes-server']).toEqual({ command: 'node', args: ['./server.mjs'] })
  })
})

describe('serverScaffold', () => {
  const code = serverScaffold(sampleServer)

  it('registers every tool exactly once', () => {
    for (const tool of sampleServer.tools) {
      expect(code.split(`name: ${JSON.stringify(tool.name)}`).length - 1).toBe(1)
    }
  })

  it('uses the official SDK entry points', () => {
    expect(code).toContain("from '@modelcontextprotocol/sdk/server/index.js'")
    expect(code).toContain('ListToolsRequestSchema')
    expect(code).toContain('CallToolRequestSchema')
    expect(code).toContain('await server.connect(new StdioServerTransport())')
  })

  it('escapes template literals in the generated error message', () => {
    expect(code).toContain('`Unknown tool: ${request.params.name}`')
  })

  it('indents handler bodies inside the run function', () => {
    expect(code).toContain('      const words = args.text')
  })
})
