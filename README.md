# MCP Studio

**Live: https://mcp-studio-akshaj.vercel.app**

![mcp-studio running at https://mcp-studio-akshaj.vercel.app](docs/screenshot.png)

Design, test and export Model Context Protocol tools in the browser. No sign-up, no API keys.

**Status:** in progress. Not yet deployed.

## Features
- Edit tools: name, description, JSON Schema input, handler body
- Playground: arguments are validated against the schema before dispatch
- Handlers run in a Web Worker with a 2 s timeout
- Protocol log of JSON-RPC `tools/list` and `tools/call` exchanges
- Export a runnable `server.mjs` (official TypeScript SDK) and a Claude Desktop config snippet

## Architecture
```mermaid
flowchart LR
  UI[React UI] --> Core[core: schema, jsonrpc, exporters]
  UI --> Runner[runner.ts]
  Runner -->|postMessage, timeout| Worker[handler.worker]
  Worker --> Sandbox[sandbox: runHandler]
  UI --> Export[exporters]
```

## Tech stack
React 19, TypeScript, Vite, Vitest + Testing Library, oxlint, GitHub Actions CI.

## Run locally
```powershell
npm install
npm run dev
npm test
npm run build
```

Built by Akshaj V Nair → https://akshajvnair-dev.vercel.app
