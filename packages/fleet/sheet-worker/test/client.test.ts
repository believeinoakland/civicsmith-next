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
  const counts = { formulaCells: 1, errors: 0, doubted: 0, volatile: 0, spillCells: 0 };
  const result = { kind: "number", value: "1" };
  const cell = { sheet: "S", cell: "A1", formula: "=1", volatile: false, result, doubt: null };
  const lacking = { cause: "unsupported-function", function: "FOOBAR", via: null };
  const failed = { kind: "error", error: "#NAME?", ...lacking, message: null };
  const whole = { ok: true, answeredBy, macrosPresent: false, counts, cells: [cell] };
  assert.deepEqual((await givenOn(() => whole)).recompute, whole);
  const several = {
    ...whole,
    counts: { formulaCells: 5, errors: 1, doubted: 1, volatile: 0, spillCells: 0 },
    cells: [
      { ...cell, result: failed },
      { ...cell, doubt: lacking },
      { ...cell, result: { kind: "number", value: "-1.5e-300" } },
      { ...cell, result: { kind: "text", value: "abc" } },
      { ...cell, result: { kind: "boolean", value: "TRUE" } },
    ],
  };
  assert.deepEqual((await givenOn(() => several)).recompute, several);
  const withCell = (changed: object, errors = 0, doubted = 0) => ({
    ...whole,
    counts: { ...counts, errors, doubted },
    cells: [{ ...cell, ...changed }],
  });
  const limited = {
    ok: false,
    code: "over-limit",
    measure: "cells",
    key: "limit.sheet_worker.cells",
    limit: 1,
    size: 2,
  };
  const over = { ...limited, sizeIsFloor: false, answeredBy };
  assert.deepEqual((await givenOn(() => over)).recompute, over);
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
    withCell({ result: { ...failed, cause: "a new cause", function: null } }, 1),
    withCell({ result: { ...failed, function: null } }, 1),
    withCell({ result: { ...failed, cause: "circular" } }, 1),
    withCell({ result: { kind: "number", value: "abc" } }),
    withCell({ result: { kind: "number", value: "1e999" } }),
    withCell({ result: { kind: "boolean", value: "true" } }),
    withCell({ doubt: { ...lacking, cause: "undetermined", function: null } }, 0, 1),
    withCell({ doubt: undefined }),
    { ...whole, counts: { ...counts, formulaCells: 9 } },
    { ...whole, counts: { ...counts, errors: 1 } },
    { ...whole, counts: { ...counts, doubted: 1 } },
    { ...whole, counts: { ...counts, volatile: 1 } },
    { ...whole, counts: { ...counts, spillCells: 0.5 } },
    { ...over, key: "no.such.key" },
    { ...over, measure: "pages" },
    { ok: false, code: "engine-absent", detail: "gone", answeredBy },
    { ok: false, code: "not-a-workbook", detail: "torn", answeredBy },
    { ok: false, code: "engine-failed", stage: "rest", message: "", answeredBy },
    { ok: false, code: "setting-unsupported", setting: "iterate", answeredBy },
    { ok: false, code: "time-limit", key: "no.such.key", limitMs: 1, elapsedMs: 2, answeredBy },
  ];
  for (const other of others) {
    const malformed = { ok: false, code: "answer-malformed" };
    assert.deepEqual(await givenOn(() => other), { recompute: malformed, version: malformed }, JSON.stringify(other));
  }
});

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
test("a version answer that misses the contract in any one field is refused", async () => {
  const limits = { bytes: 1, cells: 2, memory: 3, loadMs: 4 };
  const version = { ok: true, answeredBy, engineAbsent: null, enabled: true, limits };
  assert.deepEqual((await givenOn(() => version)).version, version);
  const absent = { ...version, engineAbsent: "other-build", enabled: false };
  assert.deepEqual((await givenOn(() => absent)).version, absent);
  const others: unknown[] = [
    { ...version, ok: false },
    { ...version, answeredBy: { build: "2" } },
    { ...version, answeredBy: { ...answeredBy, engine: { ...pinnedEngine, wasmBytes: "1" } } },
    { ...version, engineAbsent: "gone" },
    { ...version, engineAbsent: undefined },
    { ...version, enabled: "on" },
    ...Object.keys(limits).map((name) => ({ ...version, limits: { ...limits, [name]: undefined } })),
    { ...version, limits: { ...limits, cells: "2" } },
  ];
  for (const other of others)
    assert.deepEqual(
      (await givenOn(() => other)).version,
      { ok: false, code: "answer-malformed" },
      JSON.stringify(other),
    );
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
