import type { HandlerRun } from './sandbox'
import type { WorkerRequest, WorkerResponse } from '../workers/handler.worker'

export const DEFAULT_TIMEOUT_MS = 2000

/**
 * Runs a handler in a dedicated Web Worker with a hard timeout. A handler stuck
 * in an infinite loop is terminated and reported as an error, not left to hang the UI.
 */
export function runInWorker(
  source: string,
  args: unknown,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  createWorker: () => Worker = () =>
    new Worker(new URL('../workers/handler.worker.ts', import.meta.url), { type: 'module' }),
): Promise<HandlerRun> {
  return new Promise((resolve) => {
    const worker = createWorker()
    const started = performance.now()
    const id = Date.now()

    const finish = (run: HandlerRun) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(run)
    }

    const timer = setTimeout(() => {
      finish({
        ok: false,
        error: `Timed out after ${timeoutMs} ms. The handler was stopped.`,
        durationMs: performance.now() - started,
      })
    }, timeoutMs)

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.id !== id) return
      finish({ ok: event.data.ok, output: event.data.output, error: event.data.error, durationMs: event.data.durationMs })
    }
    worker.onerror = (event) => {
      finish({ ok: false, error: event.message || 'Worker failed', durationMs: performance.now() - started })
    }

    const request: WorkerRequest = { id, source, args }
    worker.postMessage(request)
  })
}
