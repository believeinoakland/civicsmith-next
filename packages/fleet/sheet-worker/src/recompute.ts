// One workbook recomputed: what is refused before the engine sees it, then the engine's load and evaluation, and its
// cells in the contract's terms.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { AnsweredBy, NotAWorkbook, OverLimit, Recomputed, VersionAnswer, WorkbookRefusal } from "../contract.ts";
import type { Engine } from "./engine.ts";
import { judge } from "./judge.ts";
import { survey, whyNoWorkbook } from "./survey.ts";

/** The limits a workbook is held to: the most bytes, as captured and unzipped; the most cells; the most memory it is
 *  estimated to need, in bytes; and the longest the engine may take to load it, in milliseconds. */
export type Limits = VersionAnswer["limits"];

const ROWS = readBounds.sheet_worker;

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
/** The limits of this engine in one isolate, each its row's standard, since a workbook over one is refused. */
export const LIMITS: Limits = Object.freeze({
  bytes: ROWS.bytes.standard,
  cells: ROWS.cells.standard,
  memory: ROWS.memory_bytes.standard,
  loadMs: ROWS.ms.standard,
});

/** The clock, in milliseconds, and a wait until the next turn. */
export type Time = { readonly now: () => number; readonly turn: () => Promise<void> };

/** What recomputing a workbook comes to, before who answered is added. */
export type Outcome =
  ({ readonly ok: true } & Omit<Recomputed, "ok" | keyof AnsweredBy>) | ({ readonly ok: false } & WorkbookRefusal);

/** The refusal of a size over a limit, or null. */
export function overLimit(
  measure: OverLimit["measure"],
  size: number,
  limits: Limits,
  sizeIsFloor = false,
): Outcome | null {
  const [limit, { key }] =
    measure === "cells"
      ? [limits.cells, ROWS.cells]
      : measure === "memory"
        ? [limits.memory, ROWS.memory_bytes]
        : [limits.bytes, ROWS.bytes];
  return size > limit ? { ok: false, code: "over-limit", measure, key, limit, size, sizeIsFloor } : null;
}

const notAWorkbook = (detail: NotAWorkbook): Outcome => ({ ok: false, code: "not-a-workbook", detail });

/** Recomputes the workbook in `bytes` with `engine`, or answers why not. An engine that throws, by its own error or by
 *  a trap, is a refusal of this workbook. */
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function recompute(engine: Engine, bytes: Uint8Array, limits: Limits, time: Time): Promise<Outcome> {
  let stage: "load" | "evaluate" = "load";
  try {
    const seen = engine.inspect(bytes, limits.bytes, limits.cells);
    if (!seen.workbook) return notAWorkbook(seen.zip ? await whyNoWorkbook(bytes) : "not-a-zip");
    const long = overLimit("unzipped-bytes", seen.unzipped_bytes, limits, true);
    if (long !== null) return long;
    const held = await survey(bytes);
    if (held === null) return notAWorkbook("part-unreadable");
    const over = overLimit("cells", held.cells, limits) ?? overLimit("memory", held.memory, limits);
    if (over !== null) return over;
    const { externalFormulas: formulas, externalNames: definedNames } = held;
    const { parts } = seen.external;
    if (parts + formulas + definedNames > 0)
      return { ok: false, code: "external-links", parts, formulas, definedNames };
    if (held.setting !== null) return { ok: false, code: "setting-unsupported", setting: held.setting };

    const began = time.now();
    engine.load(bytes);
    // canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
    await time.turn();
    const elapsedMs = time.now() - began;
    if (elapsedMs > limits.loadMs) {
      const { key } = ROWS.ms;
      return { ok: false, code: "time-limit", key, limitMs: limits.loadMs, elapsedMs };
    }

    stage = "evaluate";
    const { sheets, cells, spill_cells: spillCells } = engine.evaluate();
    // Its memory can go before the answer is made.
    engine.close();
    const judged = judge(cells, sheets, held.names, held.filled);
    return {
      ok: true,
      macrosPresent: seen.macros,
      counts: { ...judged.counts, spillCells },
      cells: judged.cells,
    };
  } catch (error) {
    return { ok: false, code: "engine-failed", stage, message: error instanceof Error ? error.message : String(error) };
  }
}
