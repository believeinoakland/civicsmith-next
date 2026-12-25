// Which calibration is live for an engine, and which calibration the words of each page rest on.
import type { CalibrationAnswer, ReadingPiece } from "@civicsmith/found-reading";
import { stepCovers } from "@civicsmith/found-text-chain";
import type { ReadingId } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, State } from "./state.ts";
import { CALIBRATION, RESTS } from "./tables.ts";

/** The live calibration of an engine, of whichever version. */
export const lastRow = (state: State, engine: string): Row | null =>
  state.rows(sql`SELECT * FROM ${CALIBRATION} WHERE engine = ${engine} ORDER BY write_order DESC LIMIT 1`)[0] ?? null;
/** The live calibration of an engine, where it is of that version, as its row. */
// canon:23q1dy — Asking which calibration is live for an engine version answers that calibration or nothing, never the nearest
// canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
export function liveRow(state: State, engine: string, version: string): Row | null {
  const row = lastRow(state, engine);
  return row?.version === version ? row : null;
}
/** A calibration as it is told, of its row with the one that took its place beside it (`superseded_by`). */
export function calibrationOf(row: Row): C.Calibration {
  const { at, by_actor, calibration, decision, drift, engine, figures, letter, probe, recorded, supersedes } = row;
  return {
    ...{ calibration, engine, version: row.version, at, letter, probe },
    ...{ inputs: JSON.parse(String(row.inputs)), scores: JSON.parse(String(row.scores)) },
    ...{ figures, decision, by: by_actor, recorded },
    supersedes: supersedes === null ? null : { calibration: supersedes, drift },
    supersededBy: row.superseded_by ?? null,
  } as unknown as C.Calibration;
}
export const liveCalibration: typeof C.liveCalibration = (acquiring, engine, version) => {
  const row = liveRow(State.of(acquiring), engine, version);
  return row === null ? null : calibrationOf(row);
};
export function calibrationFor(state: State, engine: string, version: string): CalibrationAnswer {
  const row = liveRow(state, engine, version);
  if (row === null) return { ok: true, calibration: null };
  const { calibration, letter, by_actor } = row;
  return { ok: true, calibration: { id: String(calibration), letter: letter as never, measuredBy: String(by_actor) } };
}

/** Writes what the pages of a piece rest on, by the chain they were read by, in place of what they rested on before. */
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export function restPages(tx: Transaction, document: Id<string>, reading: ReadingId, piece: ReadingPiece): void {
  const steps = (piece.chain ?? []).filter(({ calibration }) => calibration !== null && calibration !== undefined);
  const given = piece.pages.filter(({ chars }) => chars > 0).map(({ page }) => page);
  if (given.length === 0 && steps.length === 0) return;
  for (const page of [...given, ...piece.kept]) {
    runIn(tx, sql`DELETE FROM ${RESTS} WHERE document = ${document} AND reading = ${reading} AND page = ${page}`);
    for (const step of steps)
      if (stepCovers(step, page) === true)
        runIn(
          tx,
          sql`INSERT INTO ${RESTS} (document, reading, page, calibration) VALUES (${document}, ${reading}, ${page}, ${String(step.calibration)}) ON CONFLICT DO NOTHING`,
        );
  }
}
/** Has what stands of the reading before, where some of its pages were read again in place, count for the one that is
 *  told now: all but what the pages of this piece rested on. */
export function carryRests(tx: Transaction, document: Id<string>, reading: ReadingId, piece: ReadingPiece): void {
  for (const { page, chars } of piece.pages)
    if (chars > 0)
      runIn(tx, sql`DELETE FROM ${RESTS} WHERE document = ${document} AND reading <> ${reading} AND page = ${page}`);
  runIn(
    tx,
    sql`UPDATE OR REPLACE ${RESTS} SET reading = ${reading} WHERE document = ${document} AND reading <> ${reading}`,
  );
}
/** Leaves only what the reading that is held rests on, `null` for none. */
export const settleRests = (tx: Transaction, document: Id<string>, held: ReadingId | null): void =>
  void runIn(tx, sql`DELETE FROM ${RESTS} WHERE document = ${document} AND reading IS NOT ${held}`);
