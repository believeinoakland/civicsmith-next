// The client against answers no worker of this build gives, and what importing the contract brings with it.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  pinnedEngine,
  type RecomputeRefused,
  type SheetWorkerBinding,
  sheetWorkerClient,
} from "@civicsmith/fleet-sheet-worker";

const REQUEST = { capture: "ab".repeat(32), store: "bio" } as const;
const answeredBy = { build: "2", engine: pinnedEngine };

/** What the client gives on when the binding brings `answer`. */
async function givenOn(answer: () => unknown) {
  const binding: SheetWorkerBinding = { fetch: async () => ({ json: async () => answer() }) };
  const client = sheetWorkerClient(binding);
  return { recompute: await client.recompute(REQUEST), version: await client.version() };
}

test("a call that fails, or that brings no JSON, is no answer", async () => {
  const none = { ok: false, code: "no-answer" };
  const failing = sheetWorkerClient({ fetch: () => Promise.reject(new Error("the worker was ended")) });
  assert.deepEqual([await failing.recompute(REQUEST), await failing.version()], [none, none]);
  const page = await givenOn(() => JSON.parse("<html>error 1102</html>"));
  assert.deepEqual([page.recompute, page.version], [none, none]);
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("an answer the contract does not describe is refused, never given on in part", async () => {
  const counts = { formulaCells: 1, errors: 0, volatile: 0, spillCells: 0 };
  const cell = { sheet: "S", cell: "A1", formula: "=1", volatile: false, result: { kind: "number", value: "1" } };
  const whole = { ok: true, answeredBy, macrosPresent: false, counts, cells: [cell] };
  assert.deepEqual((await givenOn(() => whole)).recompute, whole);
  const others: unknown[] = [
    null,
    "text",
    {},
    { ok: false, code: "NOT_ENABLED" },
    { ok: false, code: "not-enabled" },
    { ok: false, code: "over-limit", answeredBy },
    { ok: false, code: "toString", answeredBy },
    { ...whole, answeredBy: undefined },
    { ...whole, counts: {} },
    { ...whole, cells: [cell, { ...cell, result: { kind: "number", value: 1 } }] },
    { ...whole, cells: [{ ...cell, result: { kind: "error", error: "#N/A", cause: "a new cause" } }] },
  ];
  for (const other of others) {
    const malformed = { ok: false, code: "answer-malformed" };
    assert.deepEqual(await givenOn(() => other), { recompute: malformed, version: malformed }, JSON.stringify(other));
  }
});

test("a refusal is given on with what it carries, and with what a later build adds", async () => {
  const refusal = { ok: false, code: "engine-failed", stage: "load", message: "", added: 1, answeredBy };
  assert.deepEqual((await givenOn(() => refusal)).recompute, refusal as unknown as RecomputeRefused);
});

// canon:e5y0g4 — A fleet member does one heavy, dependency-laden thing, reached only through the main program's binding to it
test("importing the contract reaches neither the engine nor the worker's entry", () => {
  const reached = new Set<string>();
  const visit = (file: URL) => {
    if (reached.has(file.href)) return;
    reached.add(file.href);
    for (const [, from] of readFileSync(file, "utf8").matchAll(/^(?:import|export|\}) (?!type).*?from "(\.[^"]+)"/gm))
      visit(new URL(from as string, file));
  };
  visit(new URL("../contract.ts", import.meta.url));
  const files = [...reached].map((href) => href.slice(href.lastIndexOf("/") + 1)).sort();
  assert.deepEqual(files, ["client.ts", "configuration.ts", "contract.ts", "pinned-engine.ts"]);
});
