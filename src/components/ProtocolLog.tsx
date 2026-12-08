import type { ProtocolMessage } from '../core/types'

interface Props {
  messages: ProtocolMessage[]
  onClear: () => void
}

export function ProtocolLog({ messages, onClear }: Props) {
  return (
    <section className="panel log" aria-labelledby="log-title">
      <header className="panel-head">
        <h2 id="log-title">Protocol log</h2>
        <button type="button" className="ghost" onClick={onClear} disabled={messages.length === 0}>
          Clear
        </button>
      </header>
      {messages.length === 0 ? (
        <p className="muted">JSON-RPC messages appear here as you call tools.</p>
      ) : (
        <ol className="messages">
          {messages.map((m) => (
            <li key={m.id}>
              <div className="meta">
                <span className="arrow">{m.direction}</span>
                <code>{m.method}</code>
                <time>{m.at}</time>
              </div>
              <pre>{JSON.stringify(m.payload, null, 2)}</pre>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
