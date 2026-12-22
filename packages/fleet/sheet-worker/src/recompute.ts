// One workbook recomputed: what is refused before the engine sees it, then the engine's load and evaluation, and its
// cells in the contract's terms.

import { boundOf, readBounds } from "@civicsmith/found-runtime-limits";
import type { CellError, CellValue, Recomputed, RecomputedCell, WorkbookRefusal } from "../contract.ts";
import { CAUSES, type Engine, type Evaluated, type EvaluatedCell, type Inspected } from "./engine.ts";

/** The limits a workbook is held to: the most bytes, as captured and unzipped; the most cells; and the longest the
 *  engine may take to load it, in milliseconds. */
export type Limits = { readonly bytes: number; readonly cells: number; readonly loadMs: number };

/** The limits measured for this engine in one isolate. Its memory runs at three to seven times a workbook's unzipped
 *  bytes, so memory binds before CPU does. */
export const LIMITS: Limits = Object.freeze({
  bytes: boundOf("sheet_worker", "bytes"),
  cells: boundOf("sheet_worker", "cells"),
  loadMs: boundOf("sheet_worker", "ms"),
});

/** The clock, and a wait until the next turn. */
export type Time = { readonly now: () => number; readonly turn: () => Promise<void> };

/** What recomputing a workbook comes to, before who answered is added. */
export type Outcome =
  ({ readonly ok: true } & Omit<Recomputed, "ok" | "answeredBy">) | ({ readonly ok: false } & WorkbookRefusal);

/** The refusal of a size over a limit, or null. */
export function overLimit(
  measure: "file-bytes" | "unzipped-bytes" | "cells",
  size: number,
  limits: Limits,
  sizeIsFloor = false,
): Outcome | null {
  const [limit, { key }] =
    measure === "cells" ? [limits.cells, readBounds.sheet_worker.cells] : [limits.bytes, readBounds.sheet_worker.bytes];
  return size > limit ? { ok: false, code: "over-limit", measure, key, limit, size, sizeIsFloor } : null;
}

/** Why a container is not a workbook. The engine tells the last two apart only in the sentence it answers, which opens
 *  with "part" where a part could not be read. */
function notAWorkbook(seen: Exclude<Inspected, { workbook: true }>): Outcome {
  const detail = !seen.zip ? "not-a-zip" : seen.why.startsWith("part ") ? "part-unreadable" : "not-xlsx";
  return { ok: false, code: "not-a-workbook", detail };
}

function resultOf(cell: EvaluatedCell): CellValue | CellError {
  switch (cell.type) {
    case "number":
      return { kind: "number", value: String(cell.value) };
    case "text":
      return { kind: "text", value: cell.value };
    case "boolean":
      return { kind: "boolean", value: cell.value ? "TRUE" : "FALSE" };
    case "error":
      return {
        kind: "error",
        error: cell.error,
        cause: CAUSES[cell.cause] ?? "undetermined",
        function: cell.function ?? null,
        via: cell.via ?? null,
        message: cell.message ?? null,
      };
  }
}

function recomputed(evaluated: Evaluated, macrosPresent: boolean): Outcome {
  const { counts } = evaluated;
  return {
    ok: true,
    macrosPresent,
    counts: {
      formulaCells: counts.formula_cells,
      errors: counts.errors,
      volatile: counts.volatile,
      spillCells: evaluated.spill_cells,
    },
    cells: evaluated.cells.map(
      (cell): RecomputedCell => ({
        sheet: cell.sheet,
        cell: cell.cell,
        formula: cell.formula,
        volatile: cell.volatile,
        result: resultOf(cell),
      }),
    ),
  };
}

/** Recomputes the workbook in `bytes` with `engine`, or answers why not. An engine that throws, by its own error or by
 *  a trap, is a refusal of this workbook. */
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function recompute(engine: Engine, bytes: Uint8Array, limits: Limits, time: Time): Promise<Outcome> {
  let stage: "load" | "evaluate" = "load";
  try {
    const seen = engine.inspect(bytes, limits.bytes, limits.cells);
    if (!seen.workbook) return notAWorkbook(seen);
    const over =
      overLimit("unzipped-bytes", seen.unzipped_bytes, limits, true) ?? overLimit("cells", seen.cells ?? 0, limits);
    if (over !== null) return over;
    const { parts, formulas, defined_names: definedNames } = seen.external;
    if (parts + formulas + definedNames > 0)
      return { ok: false, code: "external-links", parts, formulas, definedNames };

    const began = time.now();
    engine.load(bytes);
    // canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
    await time.turn();
    const elapsedMs = time.now() - began;
    if (elapsedMs > limits.loadMs) {
      const { key } = readBounds.sheet_worker.ms;
      return { ok: false, code: "time-limit", key, limitMs: limits.loadMs, elapsedMs };
    }

    stage = "evaluate";
    return recomputed(engine.evaluate(), seen.macros);
  } catch (error) {
    return { ok: false, code: "engine-failed", stage, message: error instanceof Error ? error.message : String(error) };
  }
}
