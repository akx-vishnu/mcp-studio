import type { ServerDefinition, ToolDefinition } from './types'

export interface JsonRpcRequest {
  jsonrpc: '2.0'
  id: number
  method: string
  params?: Record<string, unknown>
}

export interface JsonRpcResponse {
  jsonrpc: '2.0'
  id: number
  result?: unknown
  error?: { code: number; message: string }
}

export const JSON_RPC_ERRORS = {
  invalidParams: -32602,
  methodNotFound: -32601,
  toolError: -32000,
} as const

/** The `tools/list` request and its result, in MCP wire format. */
export function toolsListRequest(id: number): JsonRpcRequest {
  return { jsonrpc: '2.0', id, method: 'tools/list' }
}

export function toolsListResult(server: ServerDefinition): JsonRpcResponse['result'] {
  return {
    tools: server.tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: { type: 'object', ...tool.inputSchema },
    })),
  }
}

export function toolsCallRequest(id: number, tool: ToolDefinition, args: unknown): JsonRpcRequest {
  return { jsonrpc: '2.0', id, method: 'tools/call', params: { name: tool.name, arguments: args as Record<string, unknown> } }
}

/** Wraps a handler's output in the MCP `CallToolResult` shape. */
export function toolCallResult(output: unknown, isError = false): JsonRpcResponse['result'] {
  const text = typeof output === 'string' ? output : JSON.stringify(output, null, 2)
  return { content: [{ type: 'text', text: text ?? 'undefined' }], isError }
}

export function isValidToolName(name: string): boolean {
  return /^[a-zA-Z0-9_-]{1,64}$/.test(name)
}
