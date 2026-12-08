import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import App from './App'

vi.mock('./core/runner', () => ({
  runInWorker: vi.fn(async (source: string, args: unknown) => {
    // Run the real handler logic on the main thread; the worker wrapper is tested separately.
    const { runHandler } = await import('./core/sandbox')
    return runHandler(source, args)
  }),
}))

describe('MCP Studio app', () => {
  afterEach(() => {
    cleanup()
  })

  it('shows the preloaded example tools', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /add_note/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /word_count/ })).toBeInTheDocument()
  })

  it('runs the main flow: call a tool with its sample arguments', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Call tool' }))
    expect(await screen.findByText('ok')).toBeInTheDocument()
    expect(screen.getAllByText(/"priority": "high"/).length).toBeGreaterThan(0)
  })

  it('logs the JSON-RPC exchange in the protocol panel', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Call tool' }))
    await screen.findByText('ok')
    expect(screen.getAllByText("tools/call", { selector: "code" }).length).toBeGreaterThan(0)
  })

  it('shows an error case: invalid arguments are rejected before dispatch', async () => {
    render(<App />)
    const textarea = screen.getByLabelText(/Arguments/)
    fireEvent.change(textarea, { target: { value: '{"text": "", "extra": 1}' } })
    fireEvent.click(screen.getByRole('button', { name: 'Call tool' }))
    expect(await screen.findByText(/Invalid arguments/)).toBeInTheDocument()
    expect(screen.getAllByText(/is not allowed/).length).toBeGreaterThan(0)
  })

  it('shows a JSON parse error for broken arguments', () => {
    render(<App />)
    fireEvent.change(screen.getByLabelText(/Arguments/), { target: { value: '{oops' } })
    fireEvent.click(screen.getByRole('button', { name: 'Call tool' }))
    expect(screen.getByText(/Not valid JSON/)).toBeInTheDocument()
  })

  it('adds a new tool and selects it', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: '+ Add tool' }))
    expect(screen.getByDisplayValue('new_tool_1')).toBeInTheDocument()
  })

  it('switches to the export view', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Export' }))
    expect(screen.getByText(/@modelcontextprotocol\/sdk/)).toBeInTheDocument()
  })
})
