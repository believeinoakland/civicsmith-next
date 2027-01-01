// The setting by which an AI's thinking is bound to what went before it, in Anthropic's form.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-gate";
import { ADAPTERS, type Asking } from "../contract.ts";

const adapter = ADAPTERS.find(({ name }) => name === "anthropic-messages") ?? assert.fail("no such form");
const ADAPTIVE = { thinking: { type: "adaptive" } } as const;
const sent = (settings: JsonValue) => {
  const asking: Asking = {
    ...{ model: "model-1", settings, told: "TOLD", tools: [], answer: null },
    turns: [{ from: "us", messages: [{ kind: "words", text: "ASKED" }] }],
    ...{ endUser: null, mostWritten: 500, mostSearches: 1 },
  };
  const out = adapter.write(asking);
  assert.ok(out.by === "request");
  return out;
};

test("thinking bound to what went before it is left out by the provider where that changed, and refuses no request", () => {
  const binds = sent({ ...ADAPTIVE, binds: true });
  assert.equal(binds.headers["anthropic-beta"], "thinking-binding-controls-2026-08-01");
  const { thinking, ...others } = JSON.parse(binds.body) as { readonly [field: string]: JsonValue };
  assert.deepEqual(thinking, { type: "adaptive", block_binding: { prefix_mismatch_behavior: "drop_block" } });
  const without = sent(ADAPTIVE);
  assert.deepEqual({ ...others, ...ADAPTIVE }, JSON.parse(without.body));
  assert.equal("anthropic-beta" in without.headers, false);
  // The field is taken with adaptive thinking alone, and would else turn it on.
  for (const more of [{}, { thinking: { type: "disabled" } }])
    assert.deepEqual(sent({ ...more, binds: true }), sent(more));
  assert.deepEqual([adapter.settings({ binds: true }), adapter.settings({ binds: "yes" })], [true, false]);
});
