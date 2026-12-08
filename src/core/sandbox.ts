export interface HandlerRun {
  ok: boolean
  output?: unknown
  error?: string
  durationMs: number
}

/**
 * Compiles a handler body into a function of `args`. Pure: no I/O, no timers.
 * The worker (see workers/handler.worker.ts) calls this inside a Web Worker so
 * an infinite loop cannot freeze the UI; the timeout is enforced by the caller.
 */
export function compileHandler(source: string): (args: unknown) => unknown {
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  return new Function('args', `"use strict";\n${source}`) as (args: unknown) => unknown
}

/** Runs a handler synchronously and captures its outcome. Used by tests and the worker. */
export function runHandler(source: string, args: unknown): HandlerRun {
  const started = performance.now()
  try {
    const output = compileHandler(source)(args)
    return { ok: true, output, durationMs: performance.now() - started }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? `${err.name}: ${err.message}` : String(err),
      durationMs: performance.now() - started,
    }
  }
}
