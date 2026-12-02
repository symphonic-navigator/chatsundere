// SPDX-License-Identifier: LGPL-3.0-only
//
// Re-run the deterministic conversation-suite across every LLM offering of one
// provider (run via the /curate skill, NEVER in CI — it needs a provider key).
// Adapters are resolved from the registry after `registerBuiltinProviders()`,
// the exact app wiring, so the suite verifies the pipe production uses.
//
//   bun run curation/run-provider-suite.ts tensorix               (all offerings)
//   bun run curation/run-provider-suite.ts nano-gpt glm deepseek  (slug substrings)
//
// Key: `keys/<file>` per KEY_FILES, or SUITE_API_KEY. SUITE_BASE_URL replaces
// the provider's baseUrl, e.g. for a host alias in front of the same upstream.
// SUITE_EXCLUDE takes comma-separated slug substrings to skip.
import { existsSync, readFileSync } from 'node:fs';
import type { ToolDef } from '../src/adapter-contract.js';
import { _resetAdapterRegistryForTests, getAdapter } from '../src/adapter-registry.js';
import { registerBuiltinProviders } from '../src/providers/_register-builtins.js';
import { _resetRegistryForTests, getProvider } from '../src/registry.js';
import type { ProviderConfig } from '../src/types.js';
import {
  type ReasoningPermutation,
  type SuiteRun,
  coreScenario,
  makeLiveBinding,
  permutationsForReasoning,
  renderSuiteReport,
  runSuite,
  visionScenario,
} from './conversation-suite/index.js';

const KEY_FILES: Record<string, string> = {
  chutes: '.chutes-test-key',
  tensorix: '.tensorix-test-key',
  mistral: '.mistral-test-key',
  wafer: '.wafer-test-key',
  novita: '.novita-test-key',
  xai: '.xai-test-key',
  'ollama-cloud': '.ollama-test-key',
  'nano-gpt': '.nano-test-key',
  openrouter: '.or-test-key',
};

const [providerId, ...filters] = process.argv.slice(2);
if (!providerId) {
  console.error('usage: bun run curation/run-provider-suite.ts <provider-id> [slug-substring…]');
  process.exit(1);
}

_resetRegistryForTests();
_resetAdapterRegistryForTests();
registerBuiltinProviders();
const provider = getProvider(providerId);
if (!provider) throw new Error(`unknown provider: ${providerId}`);

function readKey(): string {
  if (process.env.SUITE_API_KEY) return process.env.SUITE_API_KEY;
  const file = KEY_FILES[providerId as string];
  const url = file ? new URL(`../../../keys/${file}`, import.meta.url) : undefined;
  if (!url || !existsSync(url)) {
    throw new Error(`no key: set SUITE_API_KEY or create keys/${file ?? '<file>'}`);
  }
  return readFileSync(url, 'utf8').trim();
}

const apiKey = readKey();
const providerConfig: ProviderConfig = {
  baseUrl: process.env.SUITE_BASE_URL ?? provider.baseUrl,
  routing: { kind: 'direct' },
};

const tools: ToolDef[] = [
  {
    name: 'generate_image',
    description: 'Generate an image from a text prompt.',
    parameters: {
      type: 'object',
      properties: { prompt: { type: 'string', description: 'What to draw.' } },
      required: ['prompt'],
    },
  },
];
const VISION_PERM: ReasoningPermutation[] = [{ label: 'default', intent: { enabled: false } }];

const excludes = (process.env.SUITE_EXCLUDE ?? '')
  .split(',')
  .map((s) => s.trim().toLowerCase())
  .filter(Boolean);
const targets = provider.offerings.filter((o) => {
  if (o.serviceKind !== 'llm' || o.adapter.kind !== 'catalogue') return false;
  const slug = o.upstreamSlug.toLowerCase();
  if (excludes.some((x) => slug.includes(x))) return false;
  return filters.length === 0 || filters.some((f) => slug.includes(f.toLowerCase()));
});

function tally(run: SuiteRun): { pass: number; fail: number; failed: string[] } {
  let pass = 0;
  const failed: string[] = [];
  for (const p of run.permutations) {
    for (const t of p.turns) {
      for (const r of t.results) {
        if (r.status === 'pass') pass += 1;
        else failed.push(`${p.label}/${t.turnId}/${r.assertion}`);
      }
    }
  }
  return { pass, fail: failed.length, failed };
}

const summary: string[] = [];
for (const o of targets) {
  if (o.adapter.kind !== 'catalogue') continue;
  const adapter = getAdapter(o.adapter.adapterId);
  const ref = `${providerId}:${o.upstreamSlug}`;
  if (!adapter) {
    summary.push(`| ${ref} | — | adapter not registered |`);
    continue;
  }
  console.log(
    `\n${'='.repeat(72)}\nOFFERING ${ref}  reasoning=${JSON.stringify(o.profile.reasoning)}\n${'='.repeat(72)}`,
  );
  // A transport failure (socket reset, timeout) ends this offering, not the run.
  try {
    const binding = makeLiveBinding({ offeringRef: ref, providerConfig, apiKey, adapter, tools });
    const core = await runSuite(
      coreScenario,
      permutationsForReasoning(o.profile.reasoning),
      binding,
    );
    console.log(renderSuiteReport(core));
    const c = tally(core);
    let line = `| ${ref} | core ${c.pass}/${c.pass + c.fail}`;
    if (o.profile.vision) {
      const visionBinding = makeLiveBinding({ offeringRef: ref, providerConfig, apiKey, adapter });
      const vision = await runSuite(visionScenario, VISION_PERM, visionBinding);
      console.log(renderSuiteReport(vision));
      const v = tally(vision);
      line += `, vision ${v.pass}/${v.pass + v.fail}`;
      c.failed.push(...v.failed.map((f) => `vision:${f}`));
    }
    summary.push(`${line} | ${c.failed.length === 0 ? 'PASS' : c.failed.join(', ')} |`);
  } catch (err) {
    console.error(`run aborted for ${ref}:`, err);
    summary.push(`| ${ref} | — | aborted: ${err instanceof Error ? err.message : String(err)} |`);
  }
}

console.log(`\n## Summary — ${providerId}\n\n| Offering | Assertions | Result |\n|---|---|---|`);
for (const line of summary) console.log(line);
