// The engine over its compiled module. The module arrives compiled, since Workers compile wasm only at upload; this
// file does not import it, so the same code runs over the module the platform compiled and one compiled elsewhere.

import type { CellCause, EngineAbsence } from "../contract.ts";
import { makeGlue } from "./engine/glue.mjs";
import { pinnedEngine } from "./pinned-engine.ts";

/** What the engine tells of a container without loading it (`inspect` in the crate). */
export type Inspected =
  | { readonly zip: false; readonly workbook: false; readonly why: string }
  | { readonly zip: true; readonly workbook: false; readonly why: string }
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

/** One formula cell as the engine answers it (`evaluate` in the crate). */
export type EvaluatedCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly formula: string;
  readonly volatile: boolean;
} & (
  | { readonly type: "number"; readonly value: number }
  | { readonly type: "text"; readonly value: string }
  | { readonly type: "boolean"; readonly value: boolean }
  | {
      readonly type: "error";
      readonly error: string;
      /** The crate's own spelling of a cause, with underscores. */
      readonly cause: string;
      readonly function?: string;
      readonly via?: string;
      readonly message?: string;
    }
);

/** Every formula cell of a workbook as the engine answers it. */
export type Evaluated = {
  readonly counts: { readonly formula_cells: number; readonly errors: number; readonly volatile: number };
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

/** The crate's causes and the contract's. */
export const CAUSES: Readonly<Record<string, CellCause>> = {
  unsupported_function: "unsupported-function",
  implicit_intersection: "implicit-intersection",
  circular: "circular",
  not_implemented: "not-implemented",
  undetermined: "undetermined",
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

/** Takes what arrived as the engine's module and starts an instance of its own over it, or answers why there is none.
 *  An instance is never used twice: one workbook's trap leaves nothing broken for the next. */
export function openEngine(module: unknown): Engine | EngineAbsence {
  if (!(module instanceof WebAssembly.Module)) return "not-a-module";
  if (!isPinned(module)) return "other-build";
  const glue = makeGlue();
  try {
    glue.initSync({ module });
    if (glue.engine_commit() !== pinnedEngine.version) return "other-build";
  } catch {
    return "not-started";
  }
  let book: ReturnType<typeof glue.Book.load> | null = null;
  return {
    inspect: (bytes, maxUnzipped, maxCells) => JSON.parse(glue.inspect(bytes, maxUnzipped, maxCells)),
    load: (bytes) => {
      book = glue.Book.load(bytes);
    },
    evaluate: () => {
      if (book === null) throw new TypeError("sheet-worker: evaluated before a workbook was loaded");
      return JSON.parse(book.evaluate());
    },
    close: () => {
      try {
        book?.free();
      } catch {
        // The instance trapped; it is dropped whole, its memory with it.
      }
      book = null;
    },
  };
}
