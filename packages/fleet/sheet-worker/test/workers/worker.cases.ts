// The worker as deployed, its engine compiled by the platform and its captures in a file store, called through the
// client the main program uses.

import assert from "node:assert/strict";
import {
  type CellDoubt,
  type CellError,
  pinnedEngine,
  type Recomputed,
  type RecomputeRefused,
  type SheetWorkerBinding,
  sheetWorkerClient,
  workerConfiguration,
} from "@civicsmith/fleet-sheet-worker";
import { platformFigures, readBounds } from "@civicsmith/found-runtime-limits";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import engine from "../../src/engine/sheet-engine.wasm";
import { type Environment, sheetWorker } from "../../src/handler.ts";
import worker from "../../src/worker.ts";
import { workbook, worksheet, zip } from "./xlsx.ts";

const ON = { VERSION: "1.2.3", SHEET_RECOMPUTE: "on" };
const BYTES = readBounds.sheet_worker.bytes.standard;
const CELLS = readBounds.sheet_worker.cells.standard;
const MEMORY = readBounds.sheet_worker.memory_bytes.standard;
const LOAD_MS = readBounds.sheet_worker.ms.standard;

/** A binding that calls a worker's handler with these bindings of its own. */
const bound = (env: Environment, fetch = worker.fetch): SheetWorkerBinding => ({
  fetch: (url, init) => fetch(new Request(url, init), env),
});

/** Holds bytes as a capture in the file store, and answers their digest. */
async function captured(env: CasesEnv, bytes: Uint8Array<ArrayBuffer>, store = "bio"): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  const capture = [...digest].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  await env.FILES.put(`${store}/captures/${capture}`, bytes);
  return capture;
}

/** What the worker answers for a workbook captured now. */
async function answered(env: CasesEnv, bytes: Uint8Array<ArrayBuffer>, fetch = worker.fetch) {
  const capture = await captured(env, bytes);
  return sheetWorkerClient(bound({ ...ON, CAPTURES: env.FILES }, fetch)).recompute({ capture, store: "bio" });
}

async function recomputed(env: CasesEnv, bytes: Uint8Array<ArrayBuffer>): Promise<Recomputed> {
  const answer = await answered(env, bytes);
  assert.ok(answer.ok, JSON.stringify(answer));
  return answer;
}

/** The refusal a workbook gets, without who answered. */
async function refused(env: CasesEnv, bytes: Uint8Array<ArrayBuffer>, fetch = worker.fetch) {
  const answer = await answered(env, bytes, fetch);
  assert.equal(answer.ok, false);
  const { answeredBy, ok, ...refusal } = answer as RecomputeRefused;
  assert.deepEqual(answeredBy, { build: "1.2.3", engine: pinnedEngine });
  return refusal;
}

/** A file store that records what is asked of it, over what `get` answers. */
function recording(get: (key: string) => unknown) {
  const calls: string[] = [];
  const CAPTURES = new Proxy(
    {},
    {
      get: (_, method) => (key: string) => {
        calls.push(`${String(method)} ${key}`);
        return get(key);
      },
    },
  ) as NonNullable<Environment["CAPTURES"]>;
  return { CAPTURES, calls };
}

const A = "ab".repeat(32);
const EXTERNAL = {
  parts: { "xl/externalLinks/externalLink1.xml": "<externalLink/>" },
  types: {
    "xl/externalLinks/externalLink1.xml":
      "application/vnd.openxmlformats-officedocument.spreadsheetml.externalLink+xml",
  },
};
const BROKEN = { "xl/workbook.xml": "<workbook><sheets>" };

export const Cases = casesObject({
  // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
  "the version names the build and the engine that answer, and says the engine loads, the switch and the limits":
    async () => {
      const version = await sheetWorkerClient(bound(ON)).version();
      assert.deepEqual(version, {
        ok: true,
        answeredBy: { build: "1.2.3", engine: pinnedEngine },
        engineAbsent: null,
        enabled: true,
        limits: { bytes: BYTES, cells: CELLS, memory: MEMORY, loadMs: LOAD_MS },
      });
      const unset = await sheetWorkerClient(bound({})).version();
      assert.ok(unset.ok);
      assert.deepEqual([unset.answeredBy.build, unset.enabled], [null, false]);
    },

  "a request naming no capture or no store is refused before anything is read": async () => {
    const { CAPTURES, calls } = recording(() => null);
    const client = sheetWorkerClient(bound({ ...ON, CAPTURES }));
    const code = async (capture: unknown, store: unknown) => {
      const answer = await client.recompute({ capture, store } as never);
      return answer.ok ? null : answer.code;
    };
    for (const capture of [undefined, 7, "ab".repeat(31), `${A}a`, "zz".repeat(32), `../${A}`])
      assert.equal(await code(capture, "bio"), "capture-malformed");
    for (const store of [undefined, null, 3, "", "BIO", "bio/x", "scratch "])
      assert.equal(await code(A, store), "store-unknown");
    const response = await bound({ ...ON, CAPTURES }).fetch("https://sheet-worker/recompute", {
      method: "POST",
      body: "not json",
    });
    assert.equal(((await response.json()) as RecomputeRefused).code, "capture-malformed");
    assert.deepEqual(calls, []);
  },

  // canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
  "recomputing is off, and nothing is read, unless the switch is exactly on": async () => {
    const { CAPTURES, calls } = recording(() => null);
    for (const SHEET_RECOMPUTE of [undefined, "", "off", "ON", "on ", "true", "1"]) {
      const env = { CAPTURES, ...(SHEET_RECOMPUTE === undefined ? {} : { SHEET_RECOMPUTE }) };
      const answer = await sheetWorkerClient(bound(env)).recompute({ capture: A, store: "bio" });
      assert.deepEqual(answer, {
        ok: false,
        code: "not-enabled",
        answeredBy: { build: null, engine: pinnedEngine },
      });
    }
    assert.deepEqual(calls, []);
  },

  "a file store not bound, a capture it does not hold and a read that fails are told apart": async (_, env) => {
    const code = async (environment: Environment) => {
      const answer = await sheetWorkerClient(bound(environment)).recompute({ capture: A, store: "bio" });
      return answer.ok ? null : answer.code;
    };
    assert.equal(await code(ON), "store-not-bound");
    await env.FILES.put(`scratch/captures/${A}`, "held in the other store");
    assert.equal(await code({ ...ON, CAPTURES: env.FILES }), "capture-absent");
    const fails = () => Promise.reject(new Error("the store failed"));
    assert.equal(await code({ ...ON, CAPTURES: { get: fails } }), "capture-unreadable");
    assert.equal(
      await code({ ...ON, CAPTURES: { get: async () => ({ size: 1, arrayBuffer: fails }) } }),
      "capture-unreadable",
    );
  },

  "any other method or path is refused": async () => {
    for (const [method, path] of [
      ["GET", "/recompute"],
      ["POST", "/version"],
      ["GET", "/"],
      ["PUT", "/recompute"],
      ["POST", "/recompute/x"],
    ] as const) {
      const response = await worker.fetch(new Request(`https://sheet-worker${path}`, { method }), ON);
      assert.equal(response.status, 404, `${method} ${path}`);
      assert.equal(((await response.json()) as RecomputeRefused).code, "route-unknown");
    }
  },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  "every formula cell is answered once, by sheet then row then column, whatever the file cached": async (_, env) => {
    const answer = await recomputed(
      env,
      workbook({
        Zed: { B2: "=1", A2: "=A1*2", C1: "=3", A1: 9 },
        "Alpha Beta": { A1: "=Zed!A2" },
      }),
    );
    assert.deepEqual(answer.answeredBy, { build: "1.2.3", engine: pinnedEngine });
    assert.deepEqual(answer.counts, { formulaCells: 4, errors: 0, doubted: 0, volatile: 0, spillCells: 0 });
    assert.equal(answer.macrosPresent, false);
    const cell = (sheet: string, address: string, formula: string, value: string) => ({
      sheet,
      cell: address,
      formula,
      volatile: false,
      result: { kind: "number", value },
      doubt: null,
    });
    assert.deepEqual(answer.cells, [
      cell("Zed", "C1", "=3", "3"),
      cell("Zed", "A2", "=A1*2", "18"),
      cell("Zed", "B2", "=1", "1"),
      cell("Alpha Beta", "A1", "=Zed!A2", "18"),
    ]);
  },

  "a number reads back to the engine's own value, and text and booleans are given as they are": async (_, env) => {
    const { cells } = await recomputed(
      env,
      workbook({
        S: { A1: 0.1, A2: 0.2, B1: "text", C1: "=A1+A2", C2: "=1/3", C3: "=2^0.5*1E+300", C4: '=B1&"!"', C5: "=A1<A2" },
      }),
    );
    const results = cells.map((one) => one.result);
    assert.deepEqual(
      results.slice(0, 3).map((one) => ("value" in one ? Number(one.value) : null)),
      [0.1 + 0.2, 1 / 3, 2 ** 0.5 * 1e300],
    );
    assert.deepEqual(results[0], { kind: "number", value: "0.30000000000000004" });
    assert.deepEqual(results[3], { kind: "text", value: "text!" });
    assert.deepEqual(results[4], { kind: "boolean", value: "TRUE" });
  },

  "a capture is read from the store named, by its digest in either case, and refused where the bytes held are not it":
    async (_, env) => {
      const real = await captured(env, workbook({ S: { A1: "=6*7" } }));
      const other = await captured(env, workbook({ S: { A1: "=1" } }), "scratch");
      await env.FILES.put(`scratch/captures/${real}`, workbook({ S: { A1: "=1" } }));
      const client = sheetWorkerClient(bound({ ...ON, CAPTURES: env.FILES }));
      const value = async (capture: string, store: "bio" | "scratch") => {
        const answer = await client.recompute({ capture, store });
        return answer.ok ? answer.cells[0]?.result : answer.code;
      };
      assert.deepEqual(await value(real, "bio"), { kind: "number", value: "42" });
      assert.deepEqual(await value(other, "scratch"), { kind: "number", value: "1" });
      assert.equal(await value(other, "bio"), "capture-absent");
      assert.equal(await value(real, "scratch"), "capture-altered");
      assert.deepEqual(await value(real.toUpperCase(), "bio"), { kind: "number", value: "42" });
    },

  // canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
  "a cell the engine cannot compute carries the engine's error and its cause, traced to the cell it came from": async (
    _,
    env,
  ) => {
    const { cells, counts } = await recomputed(
      env,
      workbook({
        S: {
          A1: 1,
          A2: 2,
          C1: "a ",
          C2: "b",
          B1: '=WEBSERVICE("http://example.invalid")',
          B2: "=B1+1",
          B3: "=@A1:A2",
          B4: "=B5+1",
          B5: "=B4+1",
          B6: '=INFO("osversion")',
          B7: "=1/0",
          B8: '=SUMPRODUCT(--(TRIM(C1:C2)="a"))',
        },
      }),
    );
    const told = cells.map((one) => {
      const { error, cause, function: called, via, message } = one.result as CellError;
      assert.equal(one.doubt, null);
      return [one.cell, error, cause, called, via, message];
    });
    const intersection = (column: number, row: number) =>
      `Error with Implicit Intersection in cell CellReferenceIndex { sheet: 0, column: ${column}, row: ${row} }`;
    assert.deepEqual(told, [
      ["B1", "#NAME?", "unsupported-function", "WEBSERVICE", null, "Invalid function: webservice"],
      ["B2", "#NAME?", "unsupported-function", "WEBSERVICE", "S!B1", "Invalid function: webservice"],
      ["B3", "#VALUE!", "implicit-intersection", null, null, intersection(2, 3)],
      ["B4", "#CIRC!", "circular", null, null, "Circular reference detected"],
      ["B5", "#CIRC!", "circular", null, null, "Circular reference detected"],
      ["B6", "#N/IMPL", "not-implemented", null, null, "type_text not implemented"],
      ["B7", "#DIV/0!", "undetermined", null, null, "Divide by 0"],
      ["B8", "#VALUE!", "implicit-intersection", null, null, intersection(2, 8)],
    ]);
    assert.equal(counts.errors, 8);
  },

  // canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
  "a cause is told from the error, not from what else the formula holds, and an error only this engine gives has one":
    async (_, env) => {
      const { cells } = await recomputed(
        env,
        workbook(
          {
            S: {
              A1: 1,
              A2: { array: "A2:A2", formula: "=#REF!" },
              B1: "=1/0+@A1:A1",
              B2: "=IF(TRUE,1/0,FOOBAR())",
              B3: "=NoSuch+1",
              B4: "=B1+1",
              B5: "=Rate*2",
              B6: "=Total",
              B7: "=SUM(Dynamic)",
              B8: "=1+*2",
              B9: "=B5+1",
              B10: '=INFO("osversion")',
              B11: "=B10+1",
              B12: "=SUM(B11:B11)",
              B13: "=One+SUM(Two)+Twice(3)+SUM(Column)+SUM(Row)",
            },
          },
          {
            names: {
              Rate: "0.05",
              Total: "SUM(1,2)",
              Dynamic: "OFFSET(S!$A$1,0,0,2)",
              One: "S!$A$1",
              Two: "S!$A$1:$A$1",
              Twice: "_xlfn.LAMBDA(x,x*2)",
              Column: "S!$K:$K",
              Row: "S!$90:$91",
            },
          },
        ),
      );
      const told = (cell: string) => {
        const { result } = cells.find((one) => one.cell === cell) ?? assert.fail(cell);
        return result.kind === "error" ? [result.error, result.cause, result.function, result.via] : result.value;
      };
      const addresses = Array.from({ length: 13 }, (_unused, i) => `B${i + 1}`);
      assert.deepEqual(addresses.map(told), [
        ["#DIV/0!", "undetermined", null, null],
        ["#DIV/0!", "undetermined", null, null],
        ["#NAME?", "undetermined", null, null],
        ["#DIV/0!", "undetermined", null, null],
        ["#NAME?", "unsupported-name", null, null],
        ["#NAME?", "unsupported-name", null, null],
        ["#NAME?", "unsupported-name", null, null],
        ["#ERROR!", "unsupported-formula", null, null],
        ["#NAME?", "unsupported-name", null, "S!B5"],
        ["#N/IMPL", "not-implemented", null, null],
        ["#N/IMPL", "not-implemented", null, "S!B10"],
        ["#N/IMPL", "not-implemented", null, "S!B10"],
        "8",
      ]);
      const doubted = cells.filter((one) => one.doubt !== null).map((one) => [one.cell, one.doubt?.function]);
      assert.deepEqual(doubted, [["B2", "FOOBAR"]]);
    },

  // canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
  "a value reached past an error of the engine's own is in doubt, and so is every cell that rests on it": async (
    _,
    env,
  ) => {
    const answer = await recomputed(
      env,
      workbook(
        {
          S: {
            A1: 1,
            A2: 2,
            B1: '=IFERROR(WEBSERVICE("x"),0)',
            B2: '=WEBSERVICE("x")',
            B3: "=IFERROR(B2,7)",
            B4: "=B3+1",
            B5: "=IFERROR(Rate,1)",
            B6: "=ISERROR(FOOBAR(1))",
            B7: "=IFERROR(@A1:A2,9)",
            B8: "=IFERROR(B8+1,2)",
            B9: "=SUM(B3:B4)",
            B10: "=IFERROR(1/0,4)",
            B11: '=LET(f,LAMBDA(x,x+1),f(2))&"FOOBAR(1)"',
            C1: { array: "C1:C2", formula: "=IFERROR(B2+A1:A2,5)" },
            D1: "=C2*2",
          },
          "Other One": { A1: "=S!B4", A2: "=S!A1", A3: "=A1+COUNT('Other One'!A1:A2)" },
        },
        { names: { Rate: "0.05" } },
      ),
    );
    const doubts = answer.cells
      .filter((one) => one.doubt !== null)
      .map((one) => {
        const { cause, function: called, via } = one.doubt as CellDoubt;
        return [`${one.sheet}!${one.cell}`, "value" in one.result && one.result.value, cause, called, via];
      });
    const web = ["unsupported-function", "WEBSERVICE"];
    assert.deepEqual(doubts.sort(), [
      ["Other One!A1", "8", ...web, "S!B2"],
      ["Other One!A3", "10", ...web, "S!B2"],
      ["S!B1", "0", ...web, null],
      ["S!B3", "7", ...web, "S!B2"],
      ["S!B4", "8", ...web, "S!B2"],
      ["S!B5", "1", "unsupported-name", null, null],
      ["S!B6", "TRUE", "unsupported-function", "FOOBAR", null],
      ["S!B7", "9", "implicit-intersection", null, null],
      ["S!B9", "15", ...web, "S!B2"],
      ["S!C1", "5", ...web, "S!B2"],
      ["S!D1", "10", ...web, "S!B2"],
    ]);
    assert.equal(answer.counts.doubted, doubts.length);
  },

  // canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
  "a cell is volatile when its formula, a name in it or a cell it rests on calls a volatile function": async (
    _,
    env,
  ) => {
    const calls = ["NOW()", "TODAY()", "RAND()", "RANDBETWEEN(1,9)", "OFFSET(A1,0,0)", 'INDIRECT("A1")'];
    calls.push('CELL("row",A1)', 'INFO("numfile")', "_xlfn.RANDARRAY(1,1)");
    const { cells, counts } = await recomputed(
      env,
      workbook(
        {
          S: {
            A1: 1,
            ...Object.fromEntries(calls.map((call, i) => [`B${i + 1}`, `=1+${call}`])),
            C9: '="NOW()"&"TODAY()"',
            D9: "=NOWHERE+1",
            E9: '=_xlfn.CONCAT("RAND","()")',
            F9: "=G9+1",
            G9: "=SUM(B1:B2)",
            H9: "=Moment",
            I9: "=A1+C9",
          },
        },
        { names: { Moment: "NOW()" } },
      ),
    );
    assert.deepEqual(
      cells.filter((one) => one.volatile).map((one) => one.cell),
      [...calls.map((_call, i) => `B${i + 1}`), "F9", "G9", "H9"].sort(
        (a, b) => Number(a.slice(1)) - Number(b.slice(1)),
      ),
    );
    assert.equal(counts.volatile, 12);
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "the engine takes its time and its chance from what the worker is given": async (_, env) => {
    const fixed = sheetWorker({ engine, now: () => 86_400_000, random: () => 0.25, turn: async () => {} });
    const answer = await answered(env, workbook({ S: { A1: "=NOW()", A2: "=TODAY()", A3: "=RAND()" } }), fixed);
    assert.ok(answer.ok);
    assert.deepEqual(
      answer.cells.map((one) => "value" in one.result && one.result.value),
      ["25570", "25570", "0.25"],
    );
  },

  "an array formula is listed at its anchor and its spilled cells are counted": async (_, env) => {
    const { cells, counts } = await recomputed(
      env,
      workbook({ S: { A1: 1, A2: 2, A3: 3, B1: { array: "B1:B3", formula: "=A1:A3*2" } } }),
    );
    assert.deepEqual(
      cells.map((one) => [one.cell, one.result]),
      [["B1", { kind: "number", value: "2" }]],
    );
    assert.deepEqual([counts.formulaCells, counts.spillCells], [1, 2]);
  },

  // canon:m378h9 — No macro in a workbook is run, and no external link is followed
  "a workbook with macros is recomputed by its formulas alone, and says it carries them": async (_, env) => {
    const cells = { A1: 2, A2: "=A1*21" };
    const plain = await recomputed(env, workbook({ S: cells }));
    const macros = await recomputed(env, workbook({ S: cells }, { macros: true }));
    assert.equal(macros.macrosPresent, true);
    assert.deepEqual(macros.cells, plain.cells);
  },

  // canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
  "bytes that are no workbook are refused, saying what they are not": async (_, env) => {
    const text = new TextEncoder().encode("a,b\n1,2\n") as Uint8Array<ArrayBuffer>;
    const types = (part: string, type: string) =>
      `<Types><Override PartName="/${part}" ContentType="application/vnd.openxmlformats-officedocument.${type}.main+xml"/></Types>`;
    const word = {
      "[Content_Types].xml": types("word/document.xml", "wordprocessingml.document"),
      "word/document.xml": "",
    };
    const missing = { "[Content_Types].xml": types("xl/workbook.xml", "spreadsheetml.sheet") };
    const detail = async (bytes: Uint8Array<ArrayBuffer>) => {
      const refusal = await refused(env, bytes);
      return refusal.code === "not-a-workbook" ? refusal.detail : refusal.code;
    };
    assert.equal(await detail(new Uint8Array(0)), "not-a-zip");
    assert.equal(await detail(text), "not-a-zip");
    for (const parts of [{ "xl/workbook.xml": "<workbook/>" }, word, missing])
      assert.equal(await detail(zip(parts)), "not-xlsx");
    assert.equal(await detail(workbook({ S: { A1: 1 } }, { damaged: "xl/worksheets/sheet1.xml" })), "part-unreadable");
  },

  "a file over the limit in bytes is refused without being read": async () => {
    const { CAPTURES } = recording(async () => ({
      size: BYTES + 1,
      arrayBuffer: () => assert.fail("the bytes were read"),
    }));
    const answer = await sheetWorkerClient(bound({ ...ON, CAPTURES })).recompute({ capture: A, store: "bio" });
    const { answeredBy: _, ...refusal } = answer as RecomputeRefused;
    assert.deepEqual(refusal, {
      ok: false,
      code: "over-limit",
      measure: "file-bytes",
      key: "limit.sheet_worker.bytes",
      limit: BYTES,
      size: BYTES + 1,
      sizeIsFloor: false,
    });
  },

  "a workbook over a limit unzipped is refused whole, with its size; one at the limit is not": async (_, env) => {
    const spaces = workbook({ S: {} }, { parts: { "xl/worksheets/sheet1.xml": worksheet(" ".repeat(BYTES)) } });
    const unzipped = await refused(env, spaces);
    assert.ok(unzipped.code === "over-limit" && unzipped.size > BYTES);
    assert.deepEqual(
      [unzipped.measure, unzipped.key, unzipped.limit, unzipped.sizeIsFloor],
      ["unzipped-bytes", "limit.sheet_worker.bytes", BYTES, true],
    );
    const ofCells = (n: number) =>
      workbook({ S: {} }, { parts: { "xl/worksheets/sheet1.xml": worksheet(`<row r="1">${"<c/>".repeat(n)}</row>`) } });
    assert.deepEqual(await refused(env, ofCells(CELLS + 1)), {
      code: "over-limit",
      measure: "cells",
      key: "limit.sheet_worker.cells",
      limit: CELLS,
      size: CELLS + 1,
      sizeIsFloor: false,
    });
    const at = await answered(env, ofCells(CELLS));
    assert.ok(at.ok || at.code !== "over-limit");
  },

  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  "a workbook whose formulas would need more memory than the worker has is refused before the engine loads it": async (
    _,
    env,
  ) => {
    /** A row of formulas each on the one before, `n` in all, written out or shared from the first. */
    const chain = (n: number, shared: string | null) => {
      const rows: string[] = [];
      for (let row = 1; row <= n / 100; row++)
        rows.push(
          `<row r="${row}">${Array.from({ length: 100 }, (_unused, i) => {
            const at = `${String.fromCharCode(65 + Math.floor(i / 26))}${String.fromCharCode(65 + (i % 26))}${row}`;
            const isFirst = row === 1 && i === 0;
            if (shared === null) return `<c r="${at}"><f>$A$${row}+1</f></c>`;
            return `<c r="${at}"><f t="shared" si="0"${isFirst ? ` ref="AA1:DV${n / 100}">${shared}</f>` : "/>"}</c>`;
          }).join("")}</row>`,
        );
      return workbook({ S: {} }, { parts: { "xl/worksheets/sheet1.xml": worksheet(rows.join("")) } });
    };
    // Each is far within the limits of bytes and cells. The engine's own memory was measured at 88 MB for the first,
    // before its answer is read, and at 142 MB for the second.
    for (const over of [chain(50_000, null), chain(25_000, Array(100).fill("ZA1").join("+"))]) {
      const refusal = await refused(env, over);
      assert.ok(refusal.code === "over-limit" && refusal.size > MEMORY);
      assert.deepEqual(
        [refusal.measure, refusal.key, refusal.limit, refusal.sizeIsFloor],
        ["memory", "limit.sheet_worker.memory_bytes", MEMORY, false],
      );
    }
    assert.equal((await recomputed(env, chain(10_000, null))).counts.formulaCells, 10_000);
  },

  "a sheet typed by a default is held to the same limits and the same check for links": async (_, env) => {
    const typedByDefault = true;
    const cells = worksheet(`<row r="1">${"<c/>".repeat(CELLS + 1)}</row>`);
    const over = await refused(
      env,
      workbook({ S: {} }, { typedByDefault, parts: { "xl/worksheets/sheet1.xml": cells } }),
    );
    assert.ok(over.code === "over-limit" && over.measure === "cells" && over.size === CELLS + 1);
    const linked = await refused(env, workbook({ S: { A1: "=[1]Other!A1" } }, { typedByDefault }));
    assert.deepEqual(linked, { code: "external-links", parts: 0, formulas: 1, definedNames: 0 });
    const plain = await recomputed(env, workbook({ S: { A1: "=2+3" } }, { typedByDefault }));
    assert.deepEqual(plain.cells[0]?.result, { kind: "number", value: "5" });
  },

  "a reference to another workbook is seen in each form it is written in": async (_, env) => {
    const raw = (formula: string) =>
      workbook(
        { S: {} },
        { parts: { "xl/worksheets/sheet1.xml": worksheet(`<row r="1"><c r="A1"><f>${formula}</f></c></row>`) } },
      );
    for (const formula of [
      "<![CDATA[[1]Other!A1]]>",
      "&#91;1]Other!A1",
      "&#x5B;1]Other!A1",
      "[Book2.xlsx]Other!A1",
      "'C:\\x\\[Book2.xlsx]Other'!A1",
    ]) {
      const refusal = await refused(env, raw(formula));
      assert.deepEqual(refusal, { code: "external-links", parts: 0, formulas: 1, definedNames: 0 }, formula);
    }
  },

  // canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
  "a workbook set to count dates from 1904, or to calculate as displayed, is refused, naming the setting": async (
    _,
    env,
  ) => {
    const cells = { S: { A1: "=DATE(2020,1,1)" } };
    for (const [extras, setting] of [
      [{ date1904: true }, "date-1904"],
      [{ asDisplayed: true }, "precision-as-displayed"],
    ] as const)
      assert.deepEqual(await refused(env, workbook(cells, extras)), { code: "setting-unsupported", setting });
  },

  // canon:m378h9 — No macro in a workbook is run, and no external link is followed
  "a workbook that refers to others is refused, counting how, and never followed": async (_, env) => {
    const none = { code: "external-links", parts: 0, formulas: 0, definedNames: 0 };
    assert.deepEqual(await refused(env, workbook({ S: { A1: 1 } }, EXTERNAL)), { ...none, parts: 1 });
    assert.deepEqual(
      await refused(env, workbook({ S: { A1: "=[1]Other!A1", A2: "=SUM('[2]My Sheet'!B1:B3)", A3: "=A1" } })),
      { ...none, formulas: 2 },
    );
    assert.deepEqual(await refused(env, workbook({ S: { A1: "=Rate*2" } }, { names: { Rate: "[1]Rates!$A$1" } })), {
      ...none,
      definedNames: 1,
    });
    const quoted = await recomputed(env, workbook({ S: { A1: '="[1]x"&"y"' } }));
    assert.deepEqual(quoted.cells[0]?.result, { kind: "text", value: "[1]xy" });
  },

  "a workbook the engine refuses, or fails on, is refused with the stage and the engine's message, and the next is answered":
    async (_, env) => {
      const load = await refused(env, workbook({ S: { A1: 1 } }, { parts: BROKEN }));
      assert.ok(load.code === "engine-failed" && load.message.length > 0);
      assert.equal(load.stage, "load");
      // A date shifted by more months than the engine's arithmetic holds traps this build.
      const evaluate = await refused(env, workbook({ S: { A1: "=EDATE(1,1E300)" } }));
      assert.ok(evaluate.code === "engine-failed" && evaluate.message.length > 0, JSON.stringify(evaluate));
      assert.equal(evaluate.stage, "evaluate");
      const next = await recomputed(env, workbook({ S: { A1: "=2*3" } }));
      assert.deepEqual(next.cells[0]?.result, { kind: "number", value: "6" });
    },

  "the first check that applies is the one answered": async (_, env) => {
    const long = { "xl/worksheets/sheet1.xml": worksheet(" ".repeat(BYTES)) };
    const linkedAndLong = workbook({ S: {} }, { ...EXTERNAL, parts: { ...long, ...EXTERNAL.parts } });
    assert.equal((await refused(env, linkedAndLong)).code, "over-limit");
    const linkedAndBroken = workbook({ S: {} }, { ...EXTERNAL, parts: { ...BROKEN, ...EXTERNAL.parts } });
    assert.equal((await refused(env, linkedAndBroken)).code, "external-links");
  },

  // canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
  "a load over the time limit is refused, timed after a turn of the clock; one at the limit is evaluated": async (
    _,
    env,
  ) => {
    const limitMs = LOAD_MS;
    /** A worker whose clock moves by this much, and only at a turn. */
    const taking = (elapsedMs: number) => {
      let clock = 1000;
      const turn = async () => {
        clock += elapsedMs;
      };
      return sheetWorker({ engine, now: () => clock, random: () => 0.25, turn });
    };
    const book = workbook({ S: { A1: "=1+1" } });
    assert.deepEqual(await refused(env, book, taking(limitMs + 1)), {
      code: "time-limit",
      key: "limit.sheet_worker.ms",
      limitMs,
      elapsedMs: limitMs + 1,
    });
    assert.equal((await answered(env, book, taking(limitMs))).ok, true);
  },

  "two workbooks recomputed at once in one isolate do not reach each other": async (_, env) => {
    const [first, second] = await Promise.all([
      recomputed(env, workbook({ First: { A1: "=10+1" } })),
      recomputed(env, workbook({ Second: { A1: "=20+2", A2: "=A1*2" } })),
    ]);
    assert.deepEqual(
      [first, second].map((one) => one.cells.map((cell) => [cell.sheet, "value" in cell.result && cell.result.value])),
      [
        [["First", "11"]],
        [
          ["Second", "22"],
          ["Second", "44"],
        ],
      ],
    );
  },

  // canon:qjapzr — A fleet member holds no record and writes nothing to it
  "only a read of the capture is ever asked of the file store": async (_, env) => {
    const capture = await captured(env, workbook({ S: { A1: "=1" } }));
    const { CAPTURES, calls } = recording((key) => env.FILES.get(key));
    const client = sheetWorkerClient(bound({ ...ON, CAPTURES }));
    assert.equal((await client.recompute({ capture, store: "bio" })).ok, true);
    await client.recompute({ capture: A, store: "bio" });
    await client.version();
    assert.deepEqual(calls, [`get bio/captures/${capture}`, `get bio/captures/${A}`]);
  },

  "the configuration names the binding, the settings and the one value the worker reads, and the platform's CPU limit":
    async (_, env) => {
      const capture = await captured(env, workbook({ S: { A1: "=1" } }));
      const { captures, version, enabled, cpuMs } = workerConfiguration;
      assert.deepEqual([cpuMs, cpuMs], [platformFigures.cpuMs, 300_000]);
      const configured = { [captures]: env.FILES, [version]: "9", [enabled.setting]: enabled.on };
      const answer = await sheetWorkerClient(bound(configured)).recompute({ capture, store: "bio" });
      assert.ok(answer.ok);
      assert.equal(answer.answeredBy.build, "9");
    },
});
