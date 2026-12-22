// The engine over its compiled module. The module arrives compiled, since Workers compile wasm only at upload; this
// file does not import it, so the same code runs over the module the platform compiled and one compiled elsewhere.

import type { EngineAbsence } from "../contract.ts";
import { makeGlue } from "./engine/glue.mjs";
import { pinnedEngine } from "./pinned-engine.ts";

/** What the engine tells of a container without loading it (`inspect` in the crate). Its counts of cells, formulas and
 *  names see only what `survey.ts` says; the worker takes those from there. */
export type Inspected =
  | { readonly zip: boolean; readonly workbook: false; readonly why: string }
  | {
      readonly zip: true;
      readonly workbook: true;
      readonly unzipped_bytes: number;
      readonly over_unzipped: boolean;
      readonly cells: number | null;
      readonly over_cells: boolean | null;
      readonly external: { readonly parts: number; readonly formulas: number; readonly defined_names: number };
      readonly macros: boolean;
    };

/** One formula cell as the engine answers it (`evaluate` in the crate). Its own guess at a volatile cell, a cause and an
 *  origin goes by the formula's text alone, and is not used: `judge.ts` works them out. */
export type EvaluatedCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly formula: string;
} & (
  | { readonly type: "number"; readonly value: number }
  | { readonly type: "text"; readonly value: string }
  | { readonly type: "boolean"; readonly value: boolean }
  | {
      readonly type: "error";
      readonly error: string;
      readonly message?: string;
    }
);

/** Every formula cell of a workbook as the engine answers it. */
export type Evaluated = {
  readonly sheets: readonly string[];
  readonly spill_cells: number;
  readonly cells: readonly EvaluatedCell[];
};

/** One engine instance, for one workbook: inspected, loaded, evaluated, closed. Each step may throw the engine's own
 *  error, or a trap. */
export type Engine = {
  inspect(bytes: Uint8Array, maxUnzipped: number, maxCells: number): Inspected;
  load(bytes: Uint8Array): void;
  evaluate(): Evaluated;
  close(): void;
};

/** The custom section the build appends, and the exports the glue calls. */
const SECTION = "bio-engine";
const EXPORTS = ["memory", "book_load", "book_evaluate", "inspect", "engine_commit", "__wbg_book_free"];

/** How many bytes a length takes in the wasm format's variable-length encoding. */
function lengthBytes(n: number): number {
  let bytes = 1;
  while (n >= 0x80) {
    n >>>= 7;
    bytes++;
  }
  return bytes;
}

/** Whether a compiled module is the pinned build. It gives no bytes to hash, so this reads what it does give: its
 *  exports, and the section the build appended, whose stated length of code and own length must add up to the pinned
 *  file's. */
function isPinned(module: WebAssembly.Module): boolean {
  const exported = new Set(WebAssembly.Module.exports(module).map((one) => one.name));
  if (!EXPORTS.every((name) => exported.has(name))) return false;
  const [section, ...more] = WebAssembly.Module.customSections(module, SECTION);
  if (section === undefined || more.length > 0) return false;
  let facts: { engine?: unknown; commit?: unknown; code_bytes?: unknown } | null;
  try {
    facts = JSON.parse(new TextDecoder().decode(section));
  } catch {
    return false;
  }
  if (facts?.engine !== pinnedEngine.name || facts.commit !== pinnedEngine.version) return false;
  const body = lengthBytes(SECTION.length) + SECTION.length + section.byteLength;
  return Number(facts.code_bytes) + 1 + lengthBytes(body) + body === pinnedEngine.wasmBytes;
}

/** The clock, in milliseconds since 1970, and the randomness, from 0 up to 1, that the engine's functions draw on. */
export type Sources = { readonly now: () => number; readonly random: () => number };

/** Takes what arrived as the engine's module and starts an instance of its own over it, or answers why there is none.
 *  An instance is never used twice: one workbook's trap leaves nothing broken for the next. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function openEngine(module: unknown, { now, random }: Sources): Engine | EngineAbsence {
  if (!(module instanceof WebAssembly.Module)) return "not-a-module";
  if (!isPinned(module)) return "other-build";
  let glue: ReturnType<typeof makeGlue> | null = makeGlue({ now, random });
  try {
    glue.initSync({ module });
    if (glue.engine_commit() !== pinnedEngine.version) return "other-build";
  } catch {
    return "not-started";
  }
  let book: ReturnType<typeof glue.Book.load> | null = null;
  const running = () => {
    if (glue === null) throw new TypeError("sheet-worker: the engine was used after it was closed");
    return glue;
  };
  return {
    inspect: (bytes, maxUnzipped, maxCells) => JSON.parse(running().inspect(bytes, maxUnzipped, maxCells)),
    load: (bytes) => {
      book = running().Book.load(bytes);
    },
    evaluate: () => {
      if (book === null) throw new TypeError("sheet-worker: evaluated before a workbook was loaded");
      return JSON.parse(book.evaluate());
    },
    close: () => {
      try {
        book?.free();
      } catch {
        // The instance trapped; it is dropped whole all the same, its memory with it.
      }
      book = null;
      glue = null;
    },
  };
}
