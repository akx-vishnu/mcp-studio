import type { ServerDefinition } from './types'

/** A preloaded example server so the studio is useful the moment it opens. */
export const sampleServer: ServerDefinition = {
  name: 'notes-server',
  version: '0.1.0',
  tools: [
    {
      id: 'add_note',
      name: 'add_note',
      description: 'Save a short note with optional tags. Returns the saved note id.',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'The note body', minLength: 1, maxLength: 500 },
          tags: { type: 'array', items: { type: 'string' }, description: 'Optional tags' },
          priority: { type: 'string', enum: ['low', 'normal', 'high'] },
        },
        required: ['text'],
        additionalProperties: false,
      },
      handler: `const id = 'note_' + Math.abs(hash(args.text)).toString(36)
const tags = (args.tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean)
return { id, text: args.text.trim(), tags, priority: args.priority ?? 'normal' }

function hash(s) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0
  return h
}`,
      sampleArgs: '{\n  "text": "Ship the MCP Studio demo on Friday",\n  "tags": ["Work", "demo"],\n  "priority": "high"\n}',
    },
    {
      id: 'word_count',
      name: 'word_count',
      description: 'Count words, characters and estimated reading time for a piece of text.',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text to analyse' },
        },
        required: ['text'],
      },
      handler: `const words = args.text.trim().split(/\\s+/).filter(Boolean).length
return {
  words,
  characters: args.text.length,
  readingMinutes: Math.max(1, Math.round(words / 230)),
}`,
      sampleArgs: '{\n  "text": "Model Context Protocol lets assistants call your tools safely."\n}',
    },
    {
      id: 'roll_dice',
      name: 'roll_dice',
      description: 'Roll one or more dice with a given number of sides. Deterministic when a seed is supplied.',
      inputSchema: {
        type: 'object',
        properties: {
          count: { type: 'integer', minimum: 1, maximum: 10 },
          sides: { type: 'integer', minimum: 2, maximum: 100 },
          seed: { type: 'integer', description: 'Optional seed for repeatable rolls' },
        },
        required: ['count', 'sides'],
      },
      handler: `let s = (args.seed ?? Date.now()) >>> 0
const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32 }
const rolls = Array.from({ length: args.count }, () => 1 + Math.floor(next() * args.sides))
return { rolls, total: rolls.reduce((a, b) => a + b, 0) }`,
      sampleArgs: '{\n  "count": 3,\n  "sides": 6,\n  "seed": 42\n}',
    },
  ],
}
