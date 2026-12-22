// SPDX-License-Identifier: LGPL-3.0-only
import { describe, expect, it } from 'bun:test';
import type { ParseState } from '../adapter-contract.js';
import type { StreamChunk } from '../types.js';
import {
  type PendingToolCall,
  accumulateToolCalls,
  flushToolCalls,
  normaliseFinish,
  normaliseOpenAiUsage,
} from './_openai-stream.js';

describe('tool-call reassembly', () => {
  it('concatenates fragments per index and emits them on flush', () => {
    const state: ParseState = {};
    accumulateToolCalls(state, [
      { index: 0, id: 'a', function: { name: 'f', arguments: '{"x":' } },
    ]);
    accumulateToolCalls(state, [{ index: 0, function: { arguments: '1}' } }]);
    accumulateToolCalls(state, [{ index: 1, id: 'b', function: { name: 'g', arguments: '{}' } }]);
    const events: StreamChunk[] = [];
    flushToolCalls(state, events);
    expect(events).toEqual([
      { type: 'tool-call', toolCallId: 'a', name: 'f', argumentsJson: '{"x":1}' },
      { type: 'tool-call', toolCallId: 'b', name: 'g', argumentsJson: '{}' },
    ]);
    expect(state.toolCalls).toEqual({});
  });

  it('treats a missing index as 0', () => {
    const state: ParseState = {};
    accumulateToolCalls(state, [{ id: 'a', function: { name: 'f', arguments: '{' } }]);
    accumulateToolCalls(state, [{ function: { arguments: '}' } }]);
    const events: StreamChunk[] = [];
    flushToolCalls(state, events);
    expect(events).toEqual([
      { type: 'tool-call', toolCallId: 'a', name: 'f', argumentsJson: '{}' },
    ]);
  });

  it('never emits a call without an id or a name, and reports it', () => {
    const state: ParseState = {};
    accumulateToolCalls(state, [{ index: 0, function: { name: 'f', arguments: '{}' } }]);
    accumulateToolCalls(state, [{ index: 1, id: 'b', function: { arguments: '{}' } }]);
    const events: StreamChunk[] = [];
    const dropped: PendingToolCall[] = [];
    flushToolCalls(state, events, (acc) => dropped.push(acc));
    expect(events).toEqual([]);
    expect(dropped.map((d) => d.id || d.name)).toEqual(['f', 'b']);
  });

  it('tolerates an event without tool calls', () => {
    const state: ParseState = {};
    accumulateToolCalls(state, undefined);
    const events: StreamChunk[] = [];
    flushToolCalls(state, events);
    expect(events).toEqual([]);
  });
});

describe('normaliseFinish', () => {
  it('keeps the known reasons and maps the rest to unknown', () => {
    expect(['stop', 'length', 'tool_calls', 'content_filter', 'eos'].map(normaliseFinish)).toEqual([
      'stop',
      'length',
      'tool_calls',
      'content_filter',
      'unknown',
    ]);
  });
});

describe('normaliseOpenAiUsage', () => {
  const u = {
    prompt_tokens: 10,
    completion_tokens: 5,
    total_tokens: 18,
    reasoning_tokens: 2,
    prompt_tokens_details: { cached_tokens: 4 },
    completion_tokens_details: { reasoning_tokens: 3 },
  };

  it('reads nested reasoning tokens by default', () => {
    expect(normaliseOpenAiUsage(u)).toEqual({
      promptTokens: 10,
      completionTokens: 5,
      totalTokens: 18,
      reasoningTokens: 3,
      cachedTokens: 4,
    });
  });

  it('reads top-level reasoning tokens when told to', () => {
    expect(normaliseOpenAiUsage(u, 'top-level').reasoningTokens).toBe(2);
  });

  it('leaves absent or null counts out and defaults the totals to 0', () => {
    expect(
      normaliseOpenAiUsage({
        prompt_tokens_details: { cached_tokens: null },
        completion_tokens_details: { reasoning_tokens: null },
      }),
    ).toEqual({ promptTokens: 0, completionTokens: 0, totalTokens: 0 });
  });
});
