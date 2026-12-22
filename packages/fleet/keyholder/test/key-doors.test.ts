// Where each provider takes a key, against what its own pages, and Cloudflare's of its gateway, said on 22 December
// 2026. Nothing here calls a provider: an address and an answer are recorded as the page has them, answers cut short.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type CallForm, keyDoors } from "../contract.ts";

/** What the gateway's own address for each provider it knows stands for. */
const STANDS_FOR: { readonly [gateway: string]: string } = {
  openai: "https://api.openai.com/v1",
  anthropic: "https://api.anthropic.com",
  "aws-bedrock": "https:/",
  cerebras: "https://api.cerebras.ai/v1",
  cohere: "https://api.cohere.ai",
  deepseek: "https://api.deepseek.com",
  "google-ai-studio": "https://generativelanguage.googleapis.com",
  mistral: "https://api.mistral.ai",
  openrouter: "https://openrouter.ai/api/v1",
  "perplexity-ai": "https://api.perplexity.ai",
  grok: "https://api.x.ai",
};

/** The addresses each provider's pages give. */
const DOCUMENTED: { readonly [door: string]: readonly string[] } = {
  openai: ["https://api.openai.com/v1/responses", "https://api.openai.com/v1/chat/completions"],
  anthropic: ["https://api.anthropic.com/v1/messages"],
  "amazon-bedrock-us-east-1": ["https://bedrock-runtime.us-east-1.amazonaws.com/openai/v1/chat/completions"],
  cerebras: ["https://api.cerebras.ai/v1/chat/completions"],
  cohere: ["https://api.cohere.ai/compatibility/v1/chat/completions"],
  deepseek: ["https://api.deepseek.com/chat/completions", "https://api.deepseek.com/anthropic/v1/messages"],
  google: ["https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"],
  mistral: ["https://api.mistral.ai/v1/chat/completions"],
  openrouter: ["https://openrouter.ai/api/v1/responses", "https://openrouter.ai/api/v1/chat/completions"],
  perplexity: [
    "https://api.perplexity.ai/orchestrator/v1/responses",
    "https://api.perplexity.ai/orchestrator/v1/chat/completions",
    "https://api.perplexity.ai/orchestrator/v1/messages",
  ],
  xai: ["https://api.x.ai/v1/responses", "https://api.x.ai/v1/chat/completions"],
  alibaba: ["https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions"],
  fireworks: [
    "https://api.fireworks.ai/inference/v1/responses",
    "https://api.fireworks.ai/inference/v1/chat/completions",
    "https://api.fireworks.ai/inference/v1/messages",
  ],
  huggingface: ["https://router.huggingface.co/v1/chat/completions"],
  kilo: [
    "https://ai-gateway.kilo.ai/api/v1/responses",
    "https://ai-gateway.kilo.ai/api/v1/chat/completions",
    "https://ai-gateway.kilo.ai/api/v1/messages",
  ],
  meta: [
    "https://api.meta.ai/v1/responses",
    "https://api.meta.ai/v1/chat/completions",
    "https://api.meta.ai/v1/messages",
  ],
  minimax: [
    "https://api.minimax.io/v1/responses",
    "https://api.minimax.io/v1/chat/completions",
    "https://api.minimax.io/anthropic/v1/messages",
  ],
  moonshot: [
    "https://api.moonshot.ai/v1/responses",
    "https://api.moonshot.ai/v1/chat/completions",
    "https://api.moonshot.ai/anthropic/v1/messages",
  ],
  "kimi-code": ["https://api.kimi.ai/coding/v1/responses", "https://api.kimi.ai/coding/v1/chat/completions"],
  nous: ["https://inference-api.nousresearch.com/v1/chat/completions"],
  ollama: [
    "https://ollama.com/v1/responses",
    "https://ollama.com/v1/chat/completions",
    "https://ollama.com/v1/messages",
  ],
  opencode: [
    "https://opencode.ai/inference/openai/v1/responses",
    "https://opencode.ai/inference/openai/v1/chat/completions",
    "https://opencode.ai/inference/anthropic/v1/messages",
  ],
  "opencode-go": [
    "https://opencode.ai/inference/go/openai/v1/responses",
    "https://opencode.ai/inference/go/openai/v1/chat/completions",
    "https://opencode.ai/inference/go/anthropic/v1/messages",
  ],
  poe: [
    "https://api.poe.com/v1/responses",
    "https://api.poe.com/v1/chat/completions",
    "https://api.poe.com/v1/messages",
  ],
  stepfun: [
    "https://api.stepfun.ai/v1/responses",
    "https://api.stepfun.ai/v1/chat/completions",
    "https://api.stepfun.ai/v1/messages",
  ],
  xiaomi: [
    "https://api.xiaomimimo.com/v1/responses",
    "https://api.xiaomimimo.com/v1/chat/completions",
    "https://api.xiaomimimo.com/anthropic/v1/messages",
  ],
  zai: ["https://api.z.ai/api/paas/v4/chat/completions"],
};

// canon:69w1v3 — The assistant supports several AI providers, chosen by team, project and member; Anthropic is one of them
test("each door leads, through the gateway, to the addresses its provider's own pages give, and to no other", () => {
  const reached = Object.fromEntries(
    keyDoors.map(({ id, gateway, custom, forms }) => {
      const base = custom?.base ?? STANDS_FOR[gateway];
      // This one address of the gateway names a service and a region, which its provider's host is made of.
      const at = (path: string) =>
        `${base}${path}`.replace(/^(https:\/\/bedrock-runtime)\/([^/]+)/, "$1.$2.amazonaws.com");
      return [id, forms.map(({ path }) => at(path))];
    }),
  );
  assert.deepEqual(reached, DOCUMENTED);
  assert.equal(new Set(keyDoors.map(({ id }) => id)).size, keyDoors.length);
});

test("a provider the gateway is told of has the one name in its addresses that the gateway makes of it", () => {
  const told = new Map<string, string>();
  for (const { gateway, custom } of keyDoors) {
    if (custom === null) continue;
    assert.equal(gateway, `custom-${custom.slug}`);
    // As Cloudflare's page has it: letters, digits and hyphens, and an `https` address with no path of the API's in it.
    assert.match(custom.slug, /^[a-z0-9-]+$/);
    assert.equal(new URL(custom.base).origin, custom.base);
    assert.equal(told.get(custom.slug) ?? custom.base, custom.base);
    told.set(custom.slug, custom.base);
  }
  assert.ok(told.size > 0);
});

type Answer = { readonly [name: string]: unknown };
const at = (value: unknown, ...path: readonly (string | number)[]): unknown =>
  path.reduce<unknown>((held, name) => (held as { readonly [name: string]: unknown } | undefined)?.[name], value);
/** Where each form keeps an answer's words, why it ended, and what was sent and written. */
const READ: { readonly [F in CallForm]: (answer: Answer) => readonly unknown[] } = {
  "openai-responses": (answer) => [
    at(answer, "output", 0, "content", 0, "text"),
    answer.status,
    at(answer, "usage", "input_tokens"),
    at(answer, "usage", "output_tokens"),
  ],
  "openai-chat": (answer) => [
    at(answer, "choices", 0, "message", "content"),
    at(answer, "choices", 0, "finish_reason"),
    at(answer, "usage", "prompt_tokens"),
    at(answer, "usage", "completion_tokens"),
  ],
  "anthropic-messages": (answer) => [
    at(
      (answer.content as readonly Answer[]).find(({ type }) => type === "text"),
      "text",
    ),
    answer.stop_reason,
    at(answer, "usage", "input_tokens"),
    at(answer, "usage", "output_tokens"),
  ],
};
const chat = (content: string, sent: number, written: number, more: Answer = {}, usage: Answer = {}): Answer => ({
  object: "chat.completion",
  choices: [{ index: 0, message: { role: "assistant", content, ...more }, finish_reason: "stop" }],
  usage: { prompt_tokens: sent, completion_tokens: written, total_tokens: sent + written, ...usage },
});

/** The answers shown on the pages that show a whole one, by door. */
const ANSWERS: { readonly [door: string]: { readonly [F in CallForm]?: Answer } } = {
  cerebras: { "openai-chat": chat("Hello! How can I assist you today?", 69, 45, { tool_calls: null }) },
  deepseek: { "openai-chat": chat("Hello! How can I help you today?", 7, 11, {}, { prompt_cache_hit_tokens: 0 }) },
  kilo: { "openai-chat": chat("Quantum computing is a type of computation", 25, 150) },
  meta: {
    "openai-chat": chat("Here are three key differences between TCP and UDP", 25, 19),
    "openai-responses": {
      object: "response",
      status: "completed",
      store: true,
      output: [
        {
          type: "message",
          role: "assistant",
          content: [{ type: "output_text", text: "The capital of France is **Paris**.", annotations: [] }],
        },
      ],
      usage: { input_tokens: 69, output_tokens: 163, total_tokens: 232 },
    },
  },
  minimax: {
    "anthropic-messages": {
      type: "message",
      role: "assistant",
      content: [
        { type: "thinking", thinking: "To compare", signature: "6d0315c8" },
        { type: "text", text: "**9.9 is bigger than 9.11.**" },
      ],
      stop_reason: "end_turn",
      usage: { input_tokens: 13, output_tokens: 149, cache_creation_input_tokens: 0, cache_read_input_tokens: 159 },
    },
  },
  moonshot: { "openai-chat": chat("1 + 1 = 2", 373, 112, { reasoning_content: "The user is asking" }) },
  ollama: { "openai-chat": chat("Hello there!", 12, 4) },
  stepfun: {
    "openai-chat": chat("Hello! StepFun specializes in artificial intelligence", 83, 176),
    "anthropic-messages": {
      type: "message",
      role: "assistant",
      stop_reason: "end_turn",
      usage: { input_tokens: 20, output_tokens: 12 },
      content: [{ type: "text", text: "I'm an AI assistant." }],
    },
  },
  xai: { "openai-chat": chat("101 multiplied by 3 is 303.", 32, 9, { refusal: null }, { total_tokens: 135 }) },
  xiaomi: { "openai-chat": chat("Hi there! I'm MiMo", 57, 34, { tool_calls: null }) },
};

// canon:251ejq — One adapter per provider, with plans, prices and models held as data
test("an answer a provider's page shows says what was said, why it ended and what it took where the door's form has them", () => {
  for (const [door, answers] of Object.entries(ANSWERS)) {
    const forms = keyDoors.find(({ id }) => id === door)?.forms.map(({ form }) => form) ?? [];
    for (const [form, answer] of Object.entries(answers) as [CallForm, Answer][]) {
      assert.ok(forms.includes(form), `${door} takes ${form}`);
      const [words, ended, ...metered] = READ[form](answer);
      assert.equal(typeof words, "string", `${door}: ${form}`);
      assert.ok(["stop", "end_turn", "completed"].includes(String(ended)), `${door}: ${form}`);
      for (const taken of metered) assert.ok(Number.isSafeInteger(taken), `${door}: ${form}`);
    }
  }
});
