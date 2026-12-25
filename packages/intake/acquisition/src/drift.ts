// Which calibrations were since found worse, and which documents rest on them: the same judgement for the item members
// are told, the list of those documents and what could be read better.
import type { CapLetter } from "@civicsmith/found-text-chain";
import type { ReadingId } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { CALIBRATION, RESTS } from "./tables.ts";

type Measured = {
  readonly letter: CapLetter | null;
  readonly probe: string;
  readonly figures: C.Calibration["figures"];
};
const LETTERS: readonly (CapLetter | null)[] = ["A", "B", "C", null];

/** How a measurement stands to an earlier one of the same engine: by the letter each measurer gave it, never by the
 *  scores, and only where both were made by one probe and mean the same by their figures. */
// canon:cqntre — A calibration's letter is recorded by whoever measured it, never computed from its scores
// canon:gfgrvv — A fidelity figure across many documents is agreement between engines, not accuracy, unless it says accuracy
export function driftOf(before: Measured, now: Measured): C.Drift {
  if (before.probe !== now.probe || before.figures !== now.figures) return "incomparable";
  const [was, is] = [LETTERS.indexOf(before.letter), LETTERS.indexOf(now.letter)];
  if (was === is) return "same";
  return is > was ? "worse" : "better";
}

/** A calibration that a worse one took the place of, and that worse one: the last after it that can be compared with
 *  it, so that a later one by another probe ends nothing. */
export type FoundWorse = { readonly was: Row; readonly now: Row };
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export function foundWorse(state: State, engine: string | null): readonly FoundWorse[] {
  const rows = state.rows(
    sql`SELECT * FROM ${CALIBRATION} WHERE ${engine} IS NULL OR engine = ${engine} ORDER BY write_order`,
  );
  const measured = (row: Row) => row as unknown as Measured;
  return rows.flatMap((was, n) => {
    const now = rows.findLast(
      (one, m) => m > n && one.engine === was.engine && driftOf(measured(was), measured(one)) !== "incomparable",
    );
    return now !== undefined && driftOf(measured(was), measured(now)) === "worse" ? [{ was, now }] : [];
  });
}
/** Whether words of a document's reading rest on a calibration since found worse. */
export function hasWorse(state: State, document: Id<string>, reading: ReadingId): boolean {
  const rests = state.rows(
    sql`SELECT DISTINCT r.calibration, c.engine FROM ${RESTS} r JOIN ${CALIBRATION} c ON c.calibration = r.calibration WHERE r.document = ${document} AND r.reading = ${reading}`,
  );
  return rests.some(({ calibration, engine }) =>
    foundWorse(state, String(engine)).some(({ was }) => was.calibration === calibration),
  );
}
/** The documents that have words resting on a calibration, each with the readings they landed in, whether or not one of
 *  those is the reading told now. */
export const restingOn = (state: State, calibration: string): readonly Row[] =>
  state.rows(sql`SELECT DISTINCT document, reading FROM ${RESTS} WHERE calibration = ${calibration} ORDER BY document`);
