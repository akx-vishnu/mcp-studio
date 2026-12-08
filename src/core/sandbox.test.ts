import { describe, expect, it } from 'vitest'
import { runHandler } from './sandbox'
import { sampleServer } from './sample'

describe('runHandler', () => {
  it('returns the handler output', () => {
    const run = runHandler('return args.a + args.b', { a: 2, b: 3 })
    expect(run.ok).toBe(true)
    expect(run.output).toBe(5)
  })

  it('captures thrown errors as a readable message', () => {
    const run = runHandler('return args.missing.deep', {})
    expect(run.ok).toBe(false)
    expect(run.error).toMatch(/^TypeError:/)
  })

  it('reports syntax errors instead of throwing', () => {
    const run = runHandler('return (', {})
    expect(run.ok).toBe(false)
    expect(run.error).toMatch(/SyntaxError/)
  })

  it('runs every sample tool successfully with its sample arguments', () => {
    for (const tool of sampleServer.tools) {
      const run = runHandler(tool.handler, JSON.parse(tool.sampleArgs))
      expect(run.error, tool.name).toBeUndefined()
      expect(run.ok, tool.name).toBe(true)
    }
  })

  it('produces deterministic dice rolls for a fixed seed', () => {
    const dice = sampleServer.tools.find((t) => t.name === 'roll_dice')!
    const a = runHandler(dice.handler, { count: 3, sides: 6, seed: 42 }).output
    const b = runHandler(dice.handler, { count: 3, sides: 6, seed: 42 }).output
    expect(a).toEqual(b)
    const { rolls } = a as { rolls: number[] }
    expect(rolls).toHaveLength(3)
    for (const r of rolls) expect(r).toBeGreaterThanOrEqual(1)
    for (const r of rolls) expect(r).toBeLessThanOrEqual(6)
  })

  it('normalises tags in add_note', () => {
    const note = sampleServer.tools.find((t) => t.name === 'add_note')!
    const out = runHandler(note.handler, { text: '  hello ', tags: [' Work ', ''] }).output as {
      tags: string[]
      text: string
      priority: string
    }
    expect(out.text).toBe('hello')
    expect(out.tags).toEqual(['work'])
    expect(out.priority).toBe('normal')
  })
})
