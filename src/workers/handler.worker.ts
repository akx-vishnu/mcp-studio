/// <reference lib="webworker" />
import { runHandler } from '../core/sandbox'

export interface WorkerRequest {
  id: number
  source: string
  args: unknown
}

export interface WorkerResponse {
  id: number
  ok: boolean
  output?: unknown
  error?: string
  durationMs: number
}

self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const { id, source, args } = event.data
  const result = runHandler(source, args)
  const response: WorkerResponse = { id, ...result }
  // Output must be structured-clone safe; fall back to a string if it is not.
  try {
    self.postMessage(response)
  } catch {
    self.postMessage({ ...response, output: String(result.output) } satisfies WorkerResponse)
  }
}
