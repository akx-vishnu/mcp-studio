# DEVLOG: MCP Studio

## 2026-12-09 (run 1, not shipped)

**Built:** a browser studio for designing and testing Model Context Protocol tools. You define tools (name, description, JSON Schema input, handler body), call them in a playground that validates arguments first, run handlers in a Web Worker with a 2 s timeout, watch the JSON-RPC log, and export a runnable `server.mjs` (official TypeScript SDK) and a `claude_desktop_config.json` snippet.

**Idea scoring (top 3, out of 5):**

| Idea | Demand | Gap | Feasible in one run | Portfolio | Total |
|---|---|---|---|---|---|
| MCP Server Studio | 5 | 4 | 4 | 5 | 18 |
| FinSight India PWA | 4 | 3 | 4 | 4 | 15 |
| Prompt Regression Lab | 3 | 4 | 4 | 3 | 14 |

MCP is the strongest 2026 developer trend in the queue and nothing like it is in Done. Runners-up stay in the queue.

**Key decision:** handlers run in a Web Worker with `terminate()` on timeout. A `while (true)` in a handler therefore cannot freeze the UI. The pure `runHandler` lives in `src/core/sandbox.ts` and is unit-tested directly.

**Hard bug and fix:** the component test failed with "multiple elements found" because the same payload appears in the result panel and the protocol log. The assertions now use `getAllByText`, which matches what the user actually sees.

**Status:**
- `npm run lint`, `npm run typecheck`, `npm test` (44 tests), `npm run build`: all pass.
- Browser test in the built-in preview: done on 2026-12-09 after the user allowed the preview. Main flow: add_note returned `ok` with the expected JSON and two protocol log entries. Error case: invalid args were rejected client-side with both errors listed. No console errors.
- Not shipped: no GitHub repo, no push, no Vercel project yet.

**Lesson:** test the UI through the same channel the user will use. Pure-function tests alone do not prove the wiring works.

**Screenshots:** not saved yet (the browser tool returns images inline, not files). Capture them to `marketing\` in the next run.
