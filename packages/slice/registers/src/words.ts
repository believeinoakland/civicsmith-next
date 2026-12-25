// What a file says of a row, to a call or among its own readings.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type FileRow, placedWith } from "./files.ts";
import { type Did, until, type World } from "./history.ts";
import { covers, hasSaidAll, keysMet, type Pass, type RowRow, spoke } from "./moving.ts";
import { type Shelf, worldIn } from "./rows.ts";
import type { State } from "./state.ts";
import { SAY, SETTLED } from "./tables.ts";

/** What a file says of a row, by which text where it has it (`null` where that went with an expunged document); whether
 *  that is told to every member; and whether the file hasn't the row, having been read whole: so also where it can't
 *  tell that the row is gone, its register having no key or the key standing there on other rows (`RowId`). */
export type Word = {
  readonly did: Exclude<Did, "unkept">;
  readonly text: number | null;
  readonly isOpen: boolean;
  readonly isAbsent: boolean;
};

/** The readings that every member may know, and with a call those it sees. */
export function passSeen(state: State, file: FileRow, ctx: CallContext | null): (pass: Pass) => boolean {
  const isSeen = state.readingsSeen(ctx, file.register);
  return (pass) =>
    pass.open || (ctx !== null && (isSeen(pass.reading) || state.askedOf(pass.reading, file.sha256)?.open === true));
}
/** What tells the word of one file on the rows of a shelf, by some of its readings. */
export function wordsOf(shelf: Shelf, file: FileRow, isSeen: (pass: Pass) => boolean): (row: RowRow) => Word | null {
  const { state, ready } = shelf;
  let own: World | null = null;
  /** Whether a file has other rows of the same key, so that it can't tell that this one is gone. */
  const isKeyMet = (row: RowRow, pass: Pass, world: World): boolean =>
    keysMet(state, file.data, file.n, [row.known], world, [{ ...pass, open: true }], row.n).size > 0;
  /** Where the file stands: as every member may know, or where it would were it one by which something goes. */
  const worldWith = (world: World): World => {
    if (world.has(file.n)) return world;
    own ??= placedWith(state, file.data, world, file);
    return own;
  };
  /** Whether a file that is told not to have a row was read whole, as the call may know: by a reading that asked for the
   *  row, or, where only one that the call doesn't see wrote it, by that one. */
  const isWholly = (row: RowRow, did: Did | null): boolean => {
    if (did !== "not_found") return did === "gone";
    const all = ready.passes.get(file.data)?.get(file.n) ?? [];
    const seen = all.filter(isSeen);
    return (seen.length > 0 ? seen : all).some(
      (pass) => pass.speaks === "whole" && row.known <= pass.upto && covers(state, ready, row.n, pass),
    );
  };
  const wordOf = (row: RowRow): Omit<Word, "isAbsent"> | null => {
    const said = ready.says.get(row.n) ?? [];
    const written = said.find((say) => say.file === file.n && say.did !== "unkept");
    if (written !== undefined) return { did: written.did as Word["did"], text: written.text, isOpen: true };
    const world = worldIn(shelf, row);
    if (world.has(file.n) && spoke(state, ready, row, file.n)) return asBefore(said, world, file.n, true);
    // Found otherwise by a reading that kept nothing of it: how, nobody knows.
    if (said.some((say) => say.file === file.n)) return null;
    const passes = (ready.passes.get(file.data)?.get(file.n) ?? []).filter(isSeen).sort((a, b) => +b.open - +a.open);
    for (const pass of passes) {
      if (row.came < pass.listed) {
        if (pass.open || row.known > pass.upto || !covers(state, ready, row.n, pass)) continue;
        const itself = worldWith(world);
        const word = hasMovedSince(state, row, file, itself, pass.listed)
          ? null
          : asBefore(said, itself, file.n, false);
        if (word !== null) return word;
      } else if (hasSaidAll(pass)) {
        // It was compared to its end before the row came in, and would have brought it had it had it.
        const isWhole = pass.every && pass.keyed && pass.speaks === "whole" && !isKeyMet(row, pass, worldWith(world));
        if (isWhole) return { did: "gone", text: null, isOpen: pass.open };
        if (covers(state, ready, row.n, pass)) return { did: "not_found", text: null, isOpen: pass.open };
      }
    }
    return null;
  };
  return (row) => {
    const word = wordOf(row);
    return word === null ? null : { ...word, isAbsent: isWholly(row, word.did) };
  };
}
/** That a file found a row as it stood just before it. */
function asBefore(said: Parameters<typeof until>[0], world: World, file: number, isOpen: boolean) {
  const place = world.get(file) ?? null;
  if (place === null) return null;
  const { did, text } = until(said, world, place);
  return did === null || did === "unkept" ? null : { did, text: did === "reads" ? text : null, isOpen };
}
/** Whether anything before a file was said, or put elsewhere, since it was compared by a reading of which nothing is
 *  written: how the row stood then can't be told any more. */
// canon:8ghvb1 — Undetermined is a first-class answer
function hasMovedSince(state: State, row: RowRow, file: FileRow, world: World, listed: string): boolean {
  const place = world.get(file.n) ?? null;
  const since = state.rows(sql`SELECT file FROM ${SAY} WHERE row = ${row.n} AND at >= ${listed}`);
  if (since.some((say) => place === null || (world.get(Number(say.file)) ?? 0) < place)) return true;
  const inData = JSON.stringify([...world.keys()]);
  return (
    state.one(
      sql`SELECT 1 AS held FROM ${SETTLED} WHERE at >= ${listed} AND file IN (SELECT value FROM json_each(${inData})) LIMIT 1`,
    ) !== null
  );
}
