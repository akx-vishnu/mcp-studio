import { useState } from 'react'
import { validate } from '../core/schema'
import type { ToolDefinition } from '../core/types'
import type { HandlerRun } from '../core/sandbox'

export interface PlaygroundResult {
  run: HandlerRun
  validationErrors: string[]
}

interface Props {
  tool: ToolDefinition
  onCall: (args: unknown) => Promise<PlaygroundResult>
  onLog: (direction: 'client→server' | 'server→client', method: string, payload: unknown) => void
}

export function Playground({ tool, onCall, onLog }: Props) {
  const [argsText, setArgsText] = useState(tool.sampleArgs)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ text: string; isError: boolean } | null>(null)
  const [parseError, setParseError] = useState<string | null>(null)
  const [lastToolId, setLastToolId] = useState(tool.id)

  if (lastToolId !== tool.id) {
    setLastToolId(tool.id)
    setArgsText(tool.sampleArgs)
    setResult(null)
    setParseError(null)
  }

  const call = async () => {
    let args: unknown
    try {
      args = JSON.parse(argsText)
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Invalid JSON')
      return
    }
    setParseError(null)

    // Validation happens on the client, the same as a real MCP host would do before dispatch.
    const problems = validate(tool.inputSchema, args)
    if (problems.length) {
      const text = problems.map((p) => `${p.path} ${p.message}`).join('\n')
      onLog('client→server', 'tools/call', { name: tool.name, arguments: args })
      onLog('server→client', 'tools/call', { isError: true, content: [{ type: 'text', text }] })
      setResult({ text: `Invalid arguments:\n${text}`, isError: true })
      return
    }

    setBusy(true)
    onLog('client→server', 'tools/call', { name: tool.name, arguments: args })
    const outcome = await onCall(args)
    setBusy(false)
    const text = outcome.run.ok
      ? typeof outcome.run.output === 'string'
        ? outcome.run.output
        : JSON.stringify(outcome.run.output, null, 2)
      : outcome.run.error ?? 'Unknown error'
    setResult({ text, isError: !outcome.run.ok })
  }

  return (
    <section className="panel playground" aria-labelledby="play-title">
      <header className="panel-head">
        <h2 id="play-title">Playground</h2>
        <span className="muted">tools/call · {tool.name}</span>
      </header>

      <label className="field">
        <span>Arguments (JSON)</span>
        <textarea
          className="code"
          rows={6}
          spellCheck={false}
          value={argsText}
          aria-invalid={parseError !== null}
          onChange={(e) => setArgsText(e.target.value)}
        />
        {parseError && <small className="error">Not valid JSON: {parseError}</small>}
      </label>

      <div className="row">
        <button type="button" className="primary" onClick={call} disabled={busy}>
          {busy ? 'Running…' : 'Call tool'}
        </button>
      </div>

      <div className="result" aria-live="polite">
        {result ? (
          <>
            <span className={result.isError ? 'badge bad' : 'badge good'}>{result.isError ? 'isError: true' : 'ok'}</span>
            <pre>{result.text}</pre>
          </>
        ) : (
          <p className="muted">Run the tool to see its result here.</p>
        )}
      </div>
    </section>
  )
}
