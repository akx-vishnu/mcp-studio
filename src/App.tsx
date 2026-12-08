import { useCallback, useMemo, useRef, useState } from 'react'
import { ExportPanel } from './components/ExportPanel'
import { Playground, type PlaygroundResult } from './components/Playground'
import { ProtocolLog } from './components/ProtocolLog'
import { ToolEditor } from './components/ToolEditor'
import { toolCallResult, toolsListRequest, toolsListResult } from './core/jsonrpc'
import { runInWorker } from './core/runner'
import { sampleServer } from './core/sample'
import type { ProtocolMessage, ServerDefinition, ToolDefinition } from './core/types'
import { validate } from './core/schema'

function newTool(index: number): ToolDefinition {
  const id = `tool_${Date.now().toString(36)}_${index}`
  return {
    id,
    name: `new_tool_${index}`,
    description: 'Describe what this tool does for the model.',
    inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
    handler: "return `You asked for: ${args.query}`",
    sampleArgs: '{\n  "query": "hello"\n}',
  }
}

export default function App() {
  const [server, setServer] = useState<ServerDefinition>(sampleServer)
  const [selectedId, setSelectedId] = useState<string>(sampleServer.tools[0].id)
  const [messages, setMessages] = useState<ProtocolMessage[]>([])
  const [tab, setTab] = useState<'studio' | 'export'>('studio')
  const nextId = useRef(1)
  const addCounter = useRef(1)

  const selected = useMemo(
    () => server.tools.find((t) => t.id === selectedId) ?? server.tools[0],
    [server, selectedId],
  )

  const log = useCallback((direction: ProtocolMessage['direction'], method: string, payload: unknown) => {
    const id = nextId.current++
    setMessages((prev) => [...prev, { id, direction, method, payload, at: new Date().toLocaleTimeString() }].slice(-200))
  }, [])

  const updateTool = (patch: Partial<ToolDefinition>) => {
    setServer((prev) => ({
      ...prev,
      tools: prev.tools.map((t) => (t.id === selected.id ? { ...t, ...patch } : t)),
    }))
  }

  const addTool = () => {
    const tool = newTool(addCounter.current++)
    setServer((prev) => ({ ...prev, tools: [...prev.tools, tool] }))
    setSelectedId(tool.id)
  }

  const deleteTool = () => {
    if (server.tools.length <= 1) return
    const remaining = server.tools.filter((t) => t.id !== selected.id)
    setServer((prev) => ({ ...prev, tools: remaining }))
    setSelectedId(remaining[0].id)
  }

  const listTools = () => {
    const req = toolsListRequest(nextId.current)
    log('client→server', req.method, req)
    log('server→client', 'tools/list', { jsonrpc: '2.0', id: req.id, result: toolsListResult(server) })
  }

  const callTool = async (args: unknown): Promise<PlaygroundResult> => {
    const validationErrors = validate(selected.inputSchema, args).map((e) => `${e.path} ${e.message}`)
    if (validationErrors.length) {
      return { run: { ok: false, error: validationErrors.join('\n'), durationMs: 0 }, validationErrors }
    }
    const run = await runInWorker(selected.handler, args)
    log(
      'server→client',
      'tools/call',
      toolCallResult(run.ok ? run.output : run.error, !run.ok),
    )
    return { run, validationErrors: [] }
  }

  return (
    <div className="app">
      <aside className="sidebar" aria-label="Tools">
        <div className="brand">
          <span className="logo" aria-hidden="true">◆</span>
          <div>
            <strong>MCP Studio</strong>
            <small>{server.name} · v{server.version}</small>
          </div>
        </div>

        <nav className="tool-list">
          {server.tools.map((t) => (
            <button
              key={t.id}
              type="button"
              className={t.id === selected.id ? 'tool-item on' : 'tool-item'}
              onClick={() => {
                setSelectedId(t.id)
                setTab('studio')
              }}
            >
              <code>{t.name}</code>
              <span>{Object.keys(t.inputSchema.properties ?? {}).length} params</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-actions">
          <button type="button" className="ghost" onClick={addTool}>
            + Add tool
          </button>
          <button type="button" className="ghost" onClick={listTools}>
            Send tools/list
          </button>
        </div>

        <div className="sidebar-actions">
          <button type="button" className={tab === 'studio' ? 'tab on' : 'tab'} onClick={() => setTab('studio')}>
            Studio
          </button>
          <button type="button" className={tab === 'export' ? 'tab on' : 'tab'} onClick={() => setTab('export')}>
            Export
          </button>
        </div>
      </aside>

      <main className="main">
        {tab === 'studio' ? (
          <div className="grid">
            <ToolEditor key={selected.id} tool={selected} onChange={updateTool} onDelete={deleteTool} />
            <Playground key={`play-${selected.id}`} tool={selected} onCall={callTool} onLog={log} />
            <ProtocolLog messages={messages} onClear={() => setMessages([])} />
          </div>
        ) : (
          <ExportPanel server={server} />
        )}
      </main>
    </div>
  )
}
