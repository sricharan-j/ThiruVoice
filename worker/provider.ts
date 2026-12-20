import type { AskBody } from '../src/domain/api'

export interface Provider {
  select(input: Readonly<AskBody>, allowed: readonly string[], signal: AbortSignal): Promise<unknown>
}

// A deterministic stand-in. Never echo the question, even on failure.
export const mock: Provider = {
  async select(_input, allowed, signal) {
    signal.throwIfAborted()
    return { suggestionId: allowed[0] }
  },
}
