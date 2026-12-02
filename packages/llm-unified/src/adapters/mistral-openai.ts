// SPDX-License-Identifier: LGPL-3.0-only
import type {
  CanonicalRequest,
  ModelAdapter,
  ModelProfile,
  ParseState,
  WireRequest,
} from '../adapter-contract.js';
import type { ReasoningControl } from '../catalogue/types.js';
import type { StreamChunk } from '../types.js';
import {
  type OpenAiUsage,
  accumulateToolCalls,
  flushToolCalls,
  normaliseFinish,
  normaliseOpenAiUsage,
} from './_openai-stream.js';

/**
 * One typed item inside Mistral's polymorphic `delta.content` array. When
 * reasoning is active Mistral abandons OpenAI's plain-string content and sends a
 * list of `{type:'thinking'|'text', ...}` items; a `thinking` item nests its own
 * `{type:'text', text}` array (probed live 2026-05-31).
 */
interface MistralContentItem {
  type?: string;
  text?: string | null;
  thinking?: Array<{ type?: string; text?: string | null }> | null;
}

interface MistralDelta {
  choices?: Array<{
    delta?: {
      // Polymorphic: a plain string when reasoning is off / unsupported, or a
      // typed-item array when reasoning is active. See foldDeltaContent.
      content?: string | MistralContentItem[] | null;
      // Kept as a fallback only — Mistral packs thinking into `content`, NOT
      // here, but a future schema convergence to OpenAI's shape would land here.
      reasoning_content?: string | null;
      tool_calls?: Array<{
        index?: number;
        id?: string;
        function?: { name?: string; arguments?: string };
      }>;
    };
    finish_reason?: string | null;
  }>;
  usage?: OpenAiUsage | null;
}

/**
 * Fold Mistral's polymorphic `delta.content` into separate visible-text and
 * thinking-text strings. A plain string is treated as visible text (the
 * reasoning-off and large-3 path); the typed-item array form
 * `[{type:'thinking', thinking:[{type:'text', text}]}, {type:'text', text}]`
 * is split so `parseChunk` can emit `reasoning` and `token` chunks cleanly. A
 * single chunk legitimately carries both (the thinking→text transition chunk
 * has an empty `thinking:[]` item alongside the first `text` item — probed live
 * 2026-05-31). Mirrors chatsune's `_translate_delta_content`.
 */
function foldDeltaContent(content: string | MistralContentItem[] | null | undefined): {
  visible: string;
  thinking: string;
} {
  if (typeof content === 'string') return { visible: content, thinking: '' };
  if (!Array.isArray(content)) return { visible: '', thinking: '' };
  const visibleParts: string[] = [];
  const thinkingParts: string[] = [];
  for (const item of content) {
    if (item === null || typeof item !== 'object') continue;
    if (item.type === 'text') {
      if (typeof item.text === 'string') visibleParts.push(item.text);
    } else if (item.type === 'thinking') {
      for (const inner of item.thinking ?? []) {
        if (inner?.type === 'text' && typeof inner.text === 'string') {
          thinkingParts.push(inner.text);
        }
      }
    } else {
      // Tool calls arrive on delta.tool_calls, never inline in content, so an
      // unknown item type is something new from upstream — surface it.
      console.warn(`[mistral] ignored unknown delta.content item type: ${String(item.type)}`);
    }
  }
  return { visible: visibleParts.join(''), thinking: thinkingParts.join('') };
}

export interface MistralAdapterOptions {
  vision: boolean;
  /**
   * The offering's reasoning control — the source of truth for the profile.
   * A `none`-mode control means the model never receives a `reasoning_effort`
   * param (Mistral Large 3); a `toggle` means a binary high/none flag (Small 4,
   * Medium 3.5).
   */
  reasoning: ReasoningControl;
}

/**
 * Build a Mistral Cloud adapter bound to one upstream slug. Mistral is
 * OpenAI-compatible on the wire (`/chat/completions`, Bearer auth) with two
 * hard-won quirks (probed live 2026-05-31):
 *
 *   - Reasoning is a BINARY toggle via `reasoning_effort`: `'high'` on, `'none'`
 *     off, accepted only by the reasoning-capable models (Small 4, Medium 3.5).
 *     `'none'` is a GENUINE off — content reverts to a plain string with no
 *     thinking items. Mistral Large 3 takes no reasoning param at all.
 *   - When reasoning is active, `delta.content` is a polymorphic typed-item
 *     ARRAY carrying thinking blocks, not OpenAI's `reasoning_content`. The
 *     `foldDeltaContent` helper splits visible vs thinking text;
 *     `reasoning_content` is read only as a fallback.
 *
 * Tool calls arrive on `delta.tool_calls` (a single block in practice, but the
 * fragment buffer is kept for safety) and `usage` arrives on the SAME terminal
 * chunk that carries `finish_reason` (not a separate `choices: []` event), so we
 * emit the usage chunk before processing the terminal choice.
 */
export function mistralAdapter(slug: string, opts: MistralAdapterOptions): ModelAdapter {
  const reasons = opts.reasoning.mode !== 'none';
  const profile: ModelProfile = {
    reasoning: opts.reasoning,
    toolCalls: { supported: true, streaming: true, concurrentWithReasoning: true },
    vision: opts.vision,
    replayReasoning: false, // Mistral reasoning is soft-CoT — not replayed into history
  };

  return {
    profile,

    buildRequest(req: CanonicalRequest): WireRequest {
      const body: Record<string, unknown> = {
        model: slug,
        messages: req.messages,
        stream: true,
        stream_options: { include_usage: true },
      };
      // Binary reasoning toggle for the reasoning-capable models. Mistral accepts
      // only 'high' and 'none' here — effort buckets are NOT honoured, so the
      // engine's effort intent is collapsed to on→'high'.
      if (reasons) {
        body.reasoning_effort = req.reasoning.enabled ? 'high' : 'none';
      }
      if (req.tools?.length) {
        body.tools = req.tools.map((t) => ({
          type: 'function',
          function: { name: t.name, description: t.description, parameters: t.parameters },
        }));
      }
      return { model: slug, body };
    },

    parseChunk(raw: unknown, state: ParseState): { events: StreamChunk[]; state: ParseState } {
      const events: StreamChunk[] = [];
      const p = raw as MistralDelta;

      // Mistral attaches usage to the SAME chunk that carries the terminal
      // choice (probed live), so emit it first, then fall through to the choice.
      // Mistral does NOT report a reasoning-token breakdown (probed live 2026-05-31);
      // the nested field is read defensively in case a future revision adds it.
      if (p.usage) events.push({ type: 'usage', usage: normaliseOpenAiUsage(p.usage) });

      const choice = p.choices?.[0];
      if (!choice) return { events, state };

      const { visible, thinking } = foldDeltaContent(choice.delta?.content);
      // Prefer the in-content thinking; fall back to OpenAI-style
      // reasoning_content only when the content array carried none, to avoid a
      // double `reasoning` chunk during a hypothetical future schema transition.
      const reasoningText = thinking || (choice.delta?.reasoning_content ?? '');
      if (reasoningText) events.push({ type: 'reasoning', text: reasoningText });
      if (visible) events.push({ type: 'token', text: visible });

      accumulateToolCalls(state, choice.delta?.tool_calls);

      if (choice.finish_reason) {
        flushToolCalls(state, events, (acc) => {
          console.warn(
            `[mistral] dropped a tool call lacking ${acc.id ? 'a name' : 'an id'} (args ${acc.args.length} chars)`,
          );
        });
        events.push({ type: 'finish', reason: normaliseFinish(choice.finish_reason) });
      }
      return { events, state };
    },
  };
}
