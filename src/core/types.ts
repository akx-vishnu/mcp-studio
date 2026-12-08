/** A JSON Schema subset that MCP tools use for their `inputSchema`. */
export type JsonSchema = {
  type?: 'object' | 'string' | 'number' | 'integer' | 'boolean' | 'array'
  description?: string
  properties?: Record<string, JsonSchema>
  required?: string[]
  items?: JsonSchema
  enum?: Array<string | number | boolean>
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  additionalProperties?: boolean
}

export interface ToolDefinition {
  id: string
  name: string
  description: string
  inputSchema: JsonSchema
  /** JavaScript body. Receives `args` and returns a string or any JSON-serialisable value. */
  handler: string
  sampleArgs: string
}

export interface ServerDefinition {
  name: string
  version: string
  tools: ToolDefinition[]
}

export interface ValidationError {
  path: string
  message: string
}

export interface ProtocolMessage {
  id: number
  direction: 'client→server' | 'server→client'
  method: string
  payload: unknown
  at: string
}
