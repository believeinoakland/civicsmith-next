// What an import of a source's rows did under its caller's mark, kept in the import's own transaction, so that a caller
// stopped before it kept the answer is told of it when it gives the rows again.
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EventId } from "../contract.ts";
import { runIn } from "./state.ts";
import { ROW_DONE } from "./tables.ts";

/** What was done for a source's row: its event written, its event's date moved, somebody who took part corrected, the
 *  event kept out of the larger one that the row states. */
export type Done = {
  readonly written: boolean;
  readonly moved: boolean;
  readonly corrected: boolean;
  readonly keptOut: boolean;
};

/** What was done for a source's row under a mark, with a digest of what the row then stated. */
export type DoneBefore = Done & { readonly said: string };

/** A source's row as an import brought it in: its event and attestation, a digest of what it states, what was done for
 *  it under the mark before, or `null`, and what this import did. */
export type Brought = {
  readonly event: EventId;
  readonly attestation: string;
  readonly said: string;
  readonly before: DoneBefore | null;
  readonly now: Done;
};

/** A digest of what a source's row states. */
export const saidBy = (row: Parameters<typeof canonicalJson>[0]): string => sha256(canonicalJson(row));

/** What was done for a source's row, named by its attestation, under a mark, or `null` where it wasn't given under it. */
export function doneUnder(tx: Transaction, mark: string | null, attestation: string): DoneBefore | null {
  if (mark === null) return null;
  const [row] = runIn(
    tx,
    sql`SELECT said, written, moved, corrected, kept_out FROM ${ROW_DONE} WHERE mark = ${mark} AND attestation = ${attestation}`,
  );
  if (row === undefined) return null;
  const is = (flag: unknown): boolean => Number(flag) === 1;
  return {
    said: String(row.said),
    written: is(row.written),
    moved: is(row.moved),
    corrected: is(row.corrected),
    keptOut: is(row.kept_out),
  };
}

/** Keeps under the mark each row given, one for which nothing had to be done too, and what this import did for it, so
 *  that none is brought in again over what another import did since; and answers the events of all the rows given by what was
 *  done for them under the mark, before and now, each once in each list. */
export function keepUnder(
  tx: Transaction,
  mark: string,
  rows: readonly Brought[],
): {
  readonly written: readonly EventId[];
  readonly moved: readonly EventId[];
  readonly corrected: readonly EventId[];
} {
  const told = { written: new Set<EventId>(), moved: new Set<EventId>(), corrected: new Set<EventId>() };
  for (const { event, attestation, said, before, now } of rows) {
    const isAgain = before?.said === said;
    const flag = (part: keyof Done): number => (now[part] || before?.[part] === true ? 1 : 0);
    const [written, moved, corrected] = [flag("written"), flag("moved"), flag("corrected")];
    // The larger event that was refused is the one that the row then stated.
    const keptOut = now.keptOut || (isAgain && before.keptOut) ? 1 : 0;
    if (!isAgain || now.keptOut)
      runIn(
        tx,
        sql`INSERT INTO ${ROW_DONE} (mark, attestation, said, written, moved, corrected, kept_out) VALUES (${mark}, ${attestation}, ${said}, ${written}, ${moved}, ${corrected}, ${keptOut}) ON CONFLICT (mark, attestation) DO UPDATE SET said = excluded.said, written = excluded.written, moved = excluded.moved, corrected = excluded.corrected, kept_out = excluded.kept_out`,
      );
    if (written === 1) told.written.add(event);
    if (moved === 1) told.moved.add(event);
    if (corrected === 1) told.corrected.add(event);
  }
  return { written: [...told.written], moved: [...told.moved], corrected: [...told.corrected] };
}
