import { useEffect, useState } from 'react'
import { isValidToolName } from '../core/jsonrpc'
import { parseSchema } from '../core/schema'
import type { ToolDefinition } from '../core/types'

interface Props {
  tool: ToolDefinition
  onChange: (patch: Partial<ToolDefinition>) => void
  onDelete: () => void
}

export function ToolEditor({ tool, onChange, onDelete }: Props) {
  const [schemaDraft, setSchemaDraft] = useState(() => JSON.stringify(tool.inputSchema, null, 2))
  const [schemaError, setSchemaError] = useState<string | null>(null)

  // Reset the draft when a different tool is selected.
  useEffect(() => {
    setSchemaDraft(JSON.stringify(tool.inputSchema, null, 2))
    setSchemaError(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only reset on tool switch
  }, [tool.id])

  const nameOk = isValidToolName(tool.name)

  const updateSchema = (text: string) => {
    setSchemaDraft(text)
    const parsed = parseSchema(text)
    if (parsed.ok) {
      setSchemaError(null)
      onChange({ inputSchema: parsed.schema })
    } else {
      setSchemaError(parsed.error)
    }
  }

  return (
    <section className="panel editor" aria-labelledby="editor-title">
      <header className="panel-head">
        <h2 id="editor-title">Tool definition</h2>
        <button type="button" className="ghost danger" onClick={onDelete}>
          Delete tool
        </button>
      </header>

      <label className="field">
        <span>Name</span>
        <input value={tool.name} aria-invalid={!nameOk} onChange={(e) => onChange({ name: e.target.value })} />
        {!nameOk && <small className="error">Use 1–64 letters, digits, _ or -.</small>}
      </label>

      <label className="field">
        <span>Description</span>
        <textarea rows={2} value={tool.description} onChange={(e) => onChange({ description: e.target.value })} />
      </label>

      <label className="field">
        <span>Input schema (JSON Schema)</span>
        <textarea
          className="code"
          rows={10}
          spellCheck={false}
          value={schemaDraft}
          aria-invalid={schemaError !== null}
          onChange={(e) => updateSchema(e.target.value)}
        />
        {schemaError && <small className="error">Not saved yet: {schemaError}</small>}
      </label>

      <label className="field">
        <span>
          Handler body (receives <code>args</code>, runs in a Web Worker)
        </span>
        <textarea
          className="code"
          rows={9}
          spellCheck={false}
          value={tool.handler}
          onChange={(e) => onChange({ handler: e.target.value })}
        />
      </label>
    </section>
  )
}
