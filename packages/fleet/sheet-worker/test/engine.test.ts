// The engine carried: that it is the pinned build, that nothing else passes for it, and that on workbooks a city
// published it gives the values their files cached. In plain Node, since a Worker compiles no wasm and reads no files.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  pinnedEngine,
  type RecomputedCell,
  type SheetWorkerBinding,
  sheetWorkerClient,
} from "@civicsmith/fleet-sheet-worker";
import { type FormulaCell, readWorkbook } from "@civicsmith/found-formats";
import { sheetWorker } from "../src/handler.ts";
import { HELD_FUNCTIONS } from "../src/held-functions.ts";
import { workbook } from "./workers/xlsx.ts";

const read = (path: string) => new Uint8Array(readFileSync(new URL(path, import.meta.url)));
const WASM = read("../src/engine/sheet-engine.wasm");
/** Compiles wasm, which Node does and the Workers types rightly say a Worker does not. */
const compile = (bytes: Uint8Array): WebAssembly.Module =>
  new (WebAssembly.Module as unknown as new (bytes: Uint8Array) => WebAssembly.Module)(bytes);
const compiled = compile(WASM);
const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

/** The client over a worker running `engine`, its file store holding `bytes` for every capture. */
function over(engine: unknown, bytes: Uint8Array) {
  const held = { size: bytes.byteLength, arrayBuffer: async () => new Uint8Array(bytes).buffer };
  const handler = sheetWorker({ engine, now: () => 0, random: () => 0.25, turn: async () => {} });
  const env = { CAPTURES: { get: async () => held }, SHEET_RECOMPUTE: "on" };
  const binding: SheetWorkerBinding = { fetch: (url, init) => handler(new Request(url, init), env) };
  return sheetWorkerClient(binding);
}

/** The request for `bytes`, by their digest. */
const requestFor = (bytes: Uint8Array) => ({ capture: sha256(bytes), store: "bio" }) as const;

// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
test("the wasm carried is the pinned build, and its source names the same commit", () => {
  assert.deepEqual([WASM.byteLength, sha256(WASM)], [pinnedEngine.wasmBytes, pinnedEngine.wasmSha256]);
  const [section] = WebAssembly.Module.customSections(compiled, "bio-engine");
  const facts = JSON.parse(new TextDecoder().decode(section));
  assert.deepEqual([facts.engine, facts.commit], [pinnedEngine.name, pinnedEngine.version]);
  assert.equal(sha256(WASM.subarray(0, facts.code_bytes)), facts.code_sha256);
  const cargo = new TextDecoder().decode(read("../src/engine/crate/Cargo.toml"));
  const commits = [...cargo.matchAll(/rev = "([0-9a-f]+)"/g)].map((match) => match[1]);
  assert.deepEqual(commits, [pinnedEngine.version, pinnedEngine.version]);
});

test("a worker whose module is not the pinned engine recomputes nothing and says why, in its version too", async () => {
  /** The carried engine with one text in its bytes replaced by another of the same length. */
  const restated = (from: string, to: string) => {
    const at = Buffer.from(WASM).lastIndexOf(from);
    assert.ok(at > 0 && from.length === to.length, from);
    const bytes = Buffer.from(WASM);
    bytes.write(to, at, "latin1");
    return compile(bytes);
  };
  const empty = compile(new Uint8Array([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0]));
  const cases: [unknown, string][] = [
    [undefined, "not-a-module"],
    [WASM, "not-a-module"],
    [empty, "other-build"],
    [restated('"ironcalc"', '"otherone"'), "other-build"],
    [restated(pinnedEngine.version, "0".repeat(40)), "other-build"],
    [restated('"code_bytes":1866677', '"code_bytes":1866676'), "other-build"],
    // An import the glue does not give.
    [restated("__wbg_now_", "__wbg_not_"), "not-started"],
  ];
  for (const [engine, detail] of cases) {
    const client = over(engine, new Uint8Array([1, 2, 3]));
    const answer = await client.recompute(requestFor(new Uint8Array([1, 2, 3])));
    assert.ok(!answer.ok && answer.code === "engine-absent", detail);
    assert.equal(answer.detail, detail);
    const version = await client.version();
    assert.equal(version.ok && version.engineAbsent, detail);
  }
});

test("the engine holds every function it is said to hold, and lacks others", async () => {
  const called = async (names: readonly string[]) => {
    const bytes = workbook({ S: Object.fromEntries(names.map((name, i) => [`A${i + 1}`, `=${name}()`])) });
    const answer = await over(compiled, bytes).recompute(requestFor(bytes));
    assert.ok(answer.ok);
    assert.equal(answer.cells.length, names.length);
    return answer.cells.filter((one) => one.result.kind === "error" && one.result.cause === "unsupported-function");
  };
  const held = [...HELD_FUNCTIONS];
  assert.equal(held.length, 496);
  assert.deepEqual(await called(held), []);
  assert.equal((await called(["WEBSERVICE", "PIVOTBY", "CUBEVALUE"])).length, 3);
});

/** A published workbook recomputed, each formula cell paired with the cell as `found/formats` reads it. */
async function paired(name: string): Promise<(readonly [FormulaCell, RecomputedCell | undefined])[]> {
  const bytes = read(`./fixtures/${name}`);
  const [file, answer] = [await readWorkbook(bytes), await over(compiled, bytes).recompute(requestFor(bytes))];
  assert.ok(file.ok && answer.ok, name);
  const computed = new Map(answer.cells.map((cell) => [`${cell.sheet}!${cell.cell}`, cell]));
  return file.formulas
    .filter((formula) => formula.cached !== null)
    .map((formula) => [formula, computed.get(`${formula.sheet}!${formula.cell}`)] as const);
}

// canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
function agrees(formula: FormulaCell, cell: RecomputedCell | undefined): boolean {
  const cached = formula.cached ?? "";
  if (cell === undefined) return false;
  if (cell.result.kind === "error") return cell.result.error === cached;
  if (cell.result.kind !== "number") return cell.result.value === cached;
  // A date's cell stores days since the end of 1899, which `found/formats` gives as the date alone.
  const stored =
    formula.cachedKind === "date"
      ? (Date.parse(cached.includes("T") ? `${cached}Z` : cached) - Date.UTC(1899, 11, 30)) / 86_400_000
      : Number(cached);
  const [a, b] = [Number(cell.result.value), stored];
  return Math.abs(a - b) <= 1e-9 * Math.max(Math.abs(a), Math.abs(b));
}

// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
for (const [name, formulas] of [
  ["program-budget.xlsx", 62],
  ["redistricting-evaluation.xlsx", 329],
  ["city-workbook.xlsx", 301],
  ["site-list.xlsx", 156],
] as const)
  test(`every value of ${name} agrees with the one the file cached`, async () => {
    const cells = await paired(name);
    assert.equal(cells.length, formulas);
    assert.deepEqual(
      cells.filter(([formula, cell]) => !agrees(formula, cell)),
      [],
    );
  });

// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
for (const [name, causes] of [
  ["nofa-implicit-intersection.xlsx", { "implicit-intersection": 1, "not-implemented": 335 }],
  ["zoning-fees-iterating.xlsx", { circular: 312 }],
] as const)
  test(`where ${name} is not computed, each cell says why, and no value differs`, async () => {
    const apart = (await paired(name)).filter(([formula, cell]) => !agrees(formula, cell));
    const told: Record<string, number> = {};
    for (const [formula, cell] of apart) {
      assert.ok(cell?.result.kind === "error", `${formula.sheet}!${formula.cell}`);
      told[cell.result.cause] = (told[cell.result.cause] ?? 0) + 1;
    }
    assert.deepEqual(told, causes);
  });
