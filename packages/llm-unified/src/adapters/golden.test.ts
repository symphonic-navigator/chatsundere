// SPDX-License-Identifier: LGPL-3.0-only
//
// Golden wire tests: pin what every registered catalogue adapter puts on the
// wire and what it makes of a fixed upstream stream. They describe behaviour as
// it is, not as it should be, so a refactor of the adapter layer can prove it
// changed nothing. A deliberate behaviour change updates the snapshot in the
// same commit (`bun test --update-snapshots`), where review sees the diff.

import { beforeAll, describe, expect, it } from 'bun:test';
import type { CanonicalRequest, ModelAdapter, ParseState } from '../adapter-contract.js';
import { _resetAdapterRegistryForTests, getAdapter } from '../adapter-registry.js';
import { registerBuiltinProviders } from '../providers/_register-builtins.js';
import { _resetRegistryForTests, listProviders } from '../registry.js';
import type { ReasoningIntent, StreamChunk, WireMessage } from '../types.js';

const MESSAGES: WireMessage[] = [
  { role: 'system', content: 'You are a helpful companion.' },
  {
    role: 'user',
    content: [
      { type: 'text', text: 'What is in this picture? Then draw a cat.' },
      { type: 'image_url', image_url: { url: 'data:image/png;base64,iVBORw0KGgo=' } },
    ],
  },
  {
    role: 'assistant',
    content: 'A teapot. Drawing the cat now.',
    tool_calls: [
      {
        id: 'call_1',
        type: 'function',
        function: { name: 'generate_image', arguments: '{"prompt":"a calico cat"}' },
      },
    ],
  },
  { role: 'tool', tool_call_id: 'call_1', content: '{"ok":true}' },
  { role: 'user', content: 'Thanks. Now tell me about bassoons.' },
];

const TOOLS: CanonicalRequest['tools'] = [
  {
    name: 'generate_image',
    description: 'Generate an image from a prompt.',
    parameters: {
      type: 'object',
      properties: { prompt: { type: 'string' } },
      required: ['prompt'],
    },
  },
];

const INTENTS: Array<[string, ReasoningIntent]> = [
  ['off', { enabled: false }],
  ['on', { enabled: true }],
  ['low', { enabled: true, effort: 'low' }],
  ['medium', { enabled: true, effort: 'medium' }],
  ['high', { enabled: true, effort: 'high' }],
  ['max', { enabled: true, effort: 'max' }],
];

/** One OpenAI-shaped SSE stream that exercises every channel any adapter reads. */
const SSE_STREAM: unknown[] = [
  { choices: [{ delta: { reasoning: 'Thinking on reasoning. ' } }] },
  { choices: [{ delta: { reasoning_content: 'Thinking on reasoning_content. ' } }] },
  { choices: [{ delta: { content: 'Hello' } }] },
  { choices: [{ delta: { content: ' there.' } }] },
  {
    choices: [
      {
        delta: {
          tool_calls: [
            {
              index: 0,
              id: 'call_a',
              type: 'function',
              function: { name: 'generate_image', arguments: '' },
            },
          ],
        },
      },
    ],
  },
  { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '{"prompt":' } }] } }] },
  { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: '"a cat"}' } }] } }] },
  {
    choices: [
      {
        delta: {
          tool_calls: [
            {
              index: 1,
              id: 'call_b',
              type: 'function',
              function: { name: 'web_search', arguments: '{"q":"bassoon"}' },
            },
          ],
        },
      },
    ],
  },
  { choices: [{ delta: {}, finish_reason: 'tool_calls' }] },
  {
    choices: [],
    usage: {
      prompt_tokens: 100,
      completion_tokens: 40,
      total_tokens: 150,
      reasoning_tokens: 9,
      prompt_tokens_details: { cached_tokens: 20 },
      completion_tokens_details: { reasoning_tokens: 10 },
    },
  },
];

/** Edge cases fed one per fresh state: an unknown finish reason and an in-band error. */
const SSE_EDGES: unknown[] = [
  { choices: [{ delta: { content: 'x' }, finish_reason: 'weird_reason' }] },
  { error: { message: 'upstream exploded', code: 502 } },
  { choices: [{ delta: { content: 'cut' }, finish_reason: 'length' }] },
];

/** ollama native `/api/chat` NDJSON lines. */
const NDJSON_STREAM: unknown[] = [
  { message: { role: 'assistant', content: '', thinking: 'Thinking natively. ' }, done: false },
  { message: { role: 'assistant', content: 'Hello there.' }, done: false },
  {
    message: {
      role: 'assistant',
      content: '',
      tool_calls: [{ function: { name: 'generate_image', arguments: { prompt: 'a cat' } } }],
    },
    done: false,
  },
  {
    message: { role: 'assistant', content: '' },
    done: true,
    done_reason: 'stop',
    prompt_eval_count: 100,
    eval_count: 40,
  },
];

function parseAll(adapter: ModelAdapter, lines: unknown[]): StreamChunk[] {
  let state: ParseState = {};
  const out: StreamChunk[] = [];
  for (const line of lines) {
    const r = adapter.parseChunk(structuredClone(line), state);
    out.push(...r.events);
    state = r.state;
  }
  return out;
}

function parseEach(adapter: ModelAdapter, lines: unknown[]): StreamChunk[][] {
  return lines.map((line) => adapter.parseChunk(structuredClone(line), {}).events);
}

/** Keep snapshots readable: a pass-through message history is recorded as a marker. */
function compactWire(wire: ReturnType<ModelAdapter['buildRequest']>, sent: WireMessage[]): unknown {
  const body = { ...wire.body };
  if (Bun.deepEquals(body.messages, sent)) body.messages = '<unchanged>';
  return { ...wire, body };
}

function catalogueAdapters(): Array<[string, ModelAdapter]> {
  const ids = new Set<string>();
  for (const p of listProviders()) {
    for (const o of p.offerings) {
      if (o.serviceKind === 'llm' && o.adapter.kind === 'catalogue') ids.add(o.adapter.adapterId);
    }
  }
  return [...ids]
    .sort()
    .map((id): [string, ModelAdapter | undefined] => [id, getAdapter(id)])
    .filter((e): e is [string, ModelAdapter] => e[1] !== undefined);
}

beforeAll(() => {
  _resetRegistryForTests();
  _resetAdapterRegistryForTests();
  registerBuiltinProviders();
});

describe('golden wire', () => {
  it('covers a non-trivial set of adapters', () => {
    expect(catalogueAdapters().length).toBeGreaterThan(40);
  });

  it('every LLM catalogue offering resolves to a registered adapter', () => {
    const missing: string[] = [];
    for (const p of listProviders()) {
      for (const o of p.offerings) {
        if (
          o.serviceKind === 'llm' &&
          o.adapter.kind === 'catalogue' &&
          !getAdapter(o.adapter.adapterId)
        ) {
          missing.push(o.adapter.adapterId);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('pins every adapter', () => {
    // Registration order is not a contract; resolve lazily so a provider that
    // fails to register shows up as a missing id above, not a crash here.
    for (const [id, adapter] of catalogueAdapters()) {
      const requests: Record<string, unknown> = {};
      for (const [name, reasoning] of INTENTS) {
        const sent = structuredClone(MESSAGES);
        requests[name] = compactWire(adapter.buildRequest({ messages: sent, reasoning }), MESSAGES);
      }
      const sentWithTools = structuredClone(MESSAGES);
      requests.toolsAndCacheKey = compactWire(
        adapter.buildRequest({
          messages: sentWithTools,
          reasoning: { enabled: true },
          tools: structuredClone(TOOLS),
          cacheKey: 'conv-1',
        }),
        MESSAGES,
      );
      const ndjson = adapter.responseFraming === 'ndjson';
      const golden = {
        profile: adapter.profile,
        responseFraming: adapter.responseFraming ?? 'sse',
        sampling:
          adapter.mapSampling?.({ temperature: 0.7, top_p: 0.9, max_tokens: 512 }) ?? '<top-level>',
        requests,
        stream: parseAll(adapter, ndjson ? NDJSON_STREAM : SSE_STREAM),
        edges: ndjson ? [] : parseEach(adapter, SSE_EDGES),
      };
      expect(golden).toMatchSnapshot(id);
    }
  });
});
