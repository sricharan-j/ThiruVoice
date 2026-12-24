import { z } from 'zod'
import { generated } from './generated'

// Give the browser a second to receive a Worker fallback before it aborts.
export const askTimeoutMs = { suggestion: 2000, explanation: 8000, transport: 1000 } as const

const identifier = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
export const askBody = z.strictObject({
  text: z.string().max(500).trim().min(1),
  guideId: identifier,
  goal: identifier,
  replyLanguage: z.enum(['en', 'ta']),
})
export type AskBody = z.infer<typeof askBody>

export const selection = z.strictObject({ suggestionId: identifier })
export const health = z.strictObject({ ok: z.literal(true), provider: z.enum(['off', 'mock']) })
export const askResponse = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('generated'), revision: identifier, content: generated }),
  selection.extend({ kind: z.literal('suggestion') }),
  z.strictObject({ kind: z.literal('local'), reason: z.enum(['disabled', 'timeout', 'unavailable']) }),
  z.strictObject({ kind: z.literal('error'), code: z.enum([
    'origin', 'method', 'path', 'media', 'size', 'invalid', 'guide', 'limited',
  ]) }),
])
export type AskResponse = z.infer<typeof askResponse>
