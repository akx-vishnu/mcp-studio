import { useState } from 'react'
import { claudeDesktopConfig, serverScaffold } from '../core/exporters'
import type { ServerDefinition } from '../core/types'

type Tab = 'config' | 'server'

export function ExportPanel({ server }: { server: ServerDefinition }) {
  const [tab, setTab] = useState<Tab>('server')
  const [copied, setCopied] = useState(false)
  const text = tab === 'config' ? claudeDesktopConfig(server) : serverScaffold(server)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="panel export" aria-labelledby="export-title">
      <header className="panel-head">
        <h2 id="export-title">Export</h2>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'server'} className={tab === 'server' ? 'tab on' : 'tab'} onClick={() => setTab('server')}>
            server.mjs
          </button>
          <button role="tab" aria-selected={tab === 'config'} className={tab === 'config' ? 'tab on' : 'tab'} onClick={() => setTab('config')}>
            Claude Desktop config
          </button>
        </div>
      </header>
      <div className="row">
        <button type="button" className="ghost" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="code-block">{text}</pre>
    </section>
  )
}
