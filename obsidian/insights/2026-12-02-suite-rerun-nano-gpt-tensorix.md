# Conversation-suite re-run: nano-gpt and Tensorix

*2026-12-02 · Liz · first pass of the re-run owed since the tool-continuation turn landed ([[2026-09-26-suite-missed-broken-tool-continuation]])*

## Scope

Run with `curation/run-provider-suite.ts`, which resolves every adapter from the
registry after `registerBuiltinProviders()`, against the code on branch
`claude/project-thread-w2nea8` (shared OpenAI stream plumbing, golden snapshots
unchanged).

- **Tensorix:** all seven LLM offerings.
- **nano-gpt:** the 21 open-weight offerings. The premium routes (Claude,
  OpenAI, Grok, Inkling) were left out to keep the run's cost down; they still
  owe their re-run.
- **Not run:** chutes, mistral, wafer, novita, xai, ollama-cloud, openrouter
  (no key in this environment).

Failures were re-run once. "Reproduced" means the same assertion failed in both
runs.

## Results

| Offering | Result | Verdict |
|---|---|---|
| Tensorix: DeepSeek V3.2, V4 Pro, GLM 5 / 5.1 / 5.2, Kimi K2.6 | PASS | — |
| Tensorix: Kimi K3 | Flaky, 2 of 3 runs fail: with reasoning off the model writes text instead of calling `generate_image` | Curation call: tools with reasoning off are unreliable |
| nano-gpt: DeepSeek V4 Flash, V4.1 Flash, GLM 5.1 / 5.2 / 5.3 / 5.3 Flash / 5.3 Flash Uncensored, Kimi K2.6, Hunyuan 3, MiMo V2.6 Pro / Flash / Flash Uncensored | PASS | — |
| nano-gpt: DeepSeek V4 Pro | One `usage-present` miss, passed on re-run | Flake |
| nano-gpt: **MiMo V2.5 Pro (crof)** | HTTP 410 `model_unavailable` on every turn | **Dead in the field** — remove the offering |
| nano-gpt: **Mistral Large 3 675B** | HTTP 410 `model_unavailable` on every turn | **Dead in the field** — remove the offering |
| nano-gpt: **Gemma 4 31B** | Reproduced: answers a tool result with ReAct JSON (`action`, `action_input`) in three of four permutations | The chat-template defect from the vLLM case, on nano-gpt's deployment. Tools should be off for this offering until fixed upstream |
| nano-gpt: Mistral Small 4, Mistral Medium 3.5 | Reproduced: empty reply to a tool result with reasoning on | Continuation after a tool call is broken with reasoning on |
| nano-gpt: Mistral Large 4 | Reproduced: reasoning surfaces with reasoning off | The off is not honoured; the control is likely `fixed-on`, not a toggle |
| nano-gpt: GLM 5 | Reproduced: memory token not echoed with reasoning on | Memory system message not honoured with reasoning on |
| nano-gpt: MiniMax M3 | Reproduced: memory token not echoed with reasoning off | Same, with reasoning off |

## What this changes

Nothing in the catalogue yet. Each verdict above is a curation decision for
Chris (remove, demote to `partial`, change the reasoning control, or switch
tools off), to be made with the `/curate` verify playbook.
