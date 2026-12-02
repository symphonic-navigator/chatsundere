// SPDX-License-Identifier: LGPL-3.0-only
//
// Stream plumbing shared by every OpenAI-compatible adapter: reassembly of
// fragmented tool calls, finish-reason normalisation and the standard usage
// shape. Each adapter used to carry its own byte-identical copy.
import type { ParseState } from '../adapter-contract.js';
import type { NormalisedUsage, StreamChunk } from '../types.js';

/** One streamed `delta.tool_calls[]` entry in OpenAI fragment semantics. */
export interface OpenAiToolCallDelta {
  index?: number;
  id?: string;
  function?: { name?: string; arguments?: string };
}

/** A tool call being reassembled across stream events. */
export interface PendingToolCall {
  id: string;
  name: string;
  args: string;
}

/** The finish reasons the engine understands. */
export type FinishReason = 'stop' | 'length' | 'tool_calls' | 'content_filter' | 'unknown';

/** Map an upstream `finish_reason` onto the engine's set; anything else is `unknown`. */
export function normaliseFinish(reason: string): FinishReason {
  switch (reason) {
    case 'stop':
    case 'length':
    case 'tool_calls':
    case 'content_filter':
      return reason;
    default:
      return 'unknown';
  }
}

function getPending(state: ParseState): Record<string, PendingToolCall> {
  if (!state.toolCalls) state.toolCalls = {};
  return state.toolCalls as Record<string, PendingToolCall>;
}

/**
 * Fold one event's tool-call fragments into the parser state, keyed by
 * `index`. Providers split id, name and arguments across events, so the
 * arguments are concatenated until the finish event flushes them.
 */
export function accumulateToolCalls(
  state: ParseState,
  deltas: readonly OpenAiToolCallDelta[] | undefined,
): void {
  const pending = getPending(state);
  for (const tc of deltas ?? []) {
    const key = String(tc.index ?? 0);
    const acc = pending[key] ?? { id: '', name: '', args: '' };
    if (tc.id) acc.id = tc.id;
    if (tc.function?.name) acc.name = tc.function.name;
    if (typeof tc.function?.arguments === 'string') acc.args += tc.function.arguments;
    pending[key] = acc;
  }
}

/**
 * Emit every reassembled tool call that has both an id and a name, then clear
 * the buffer. `onDropped` sees the incomplete ones, which are never emitted.
 */
export function flushToolCalls(
  state: ParseState,
  events: StreamChunk[],
  onDropped?: (acc: PendingToolCall) => void,
): void {
  for (const acc of Object.values(getPending(state))) {
    if (acc.id && acc.name) {
      events.push({
        type: 'tool-call',
        toolCallId: acc.id,
        name: acc.name,
        argumentsJson: acc.args,
      });
    } else {
      onDropped?.(acc);
    }
  }
  state.toolCalls = {};
}

/** The OpenAI-standard `usage` object, with the top-level reasoning count some providers add. */
export interface OpenAiUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  total_tokens?: number;
  reasoning_tokens?: number | null;
  prompt_tokens_details?: { cached_tokens?: number | null } | null;
  completion_tokens_details?: { reasoning_tokens?: number | null } | null;
}

/**
 * Normalise an OpenAI-standard `usage` object. `reasoningAt` names where the
 * provider reports reasoning tokens: nested under `completion_tokens_details`
 * (the OpenAI standard) or top-level (chutes). The other location is ignored.
 */
export function normaliseOpenAiUsage(
  u: OpenAiUsage,
  reasoningAt: 'nested' | 'top-level' = 'nested',
): NormalisedUsage {
  const usage: NormalisedUsage = {
    promptTokens: u.prompt_tokens ?? 0,
    completionTokens: u.completion_tokens ?? 0,
    totalTokens: u.total_tokens ?? 0,
  };
  const reasoning =
    reasoningAt === 'nested' ? u.completion_tokens_details?.reasoning_tokens : u.reasoning_tokens;
  if (reasoning !== undefined && reasoning !== null) usage.reasoningTokens = reasoning;
  const cached = u.prompt_tokens_details?.cached_tokens;
  if (cached !== undefined && cached !== null) usage.cachedTokens = cached;
  return usage;
}
