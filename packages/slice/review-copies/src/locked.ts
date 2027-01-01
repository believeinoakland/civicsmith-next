// The evidence of a draft's copy once something that it was drawn from was removed for good: it goes the way that this
// went. While a litigation hold stands a locked copy of it stays, which nobody reads and `kernel/store` knows by one of the
// things that it was drawn from alone; so what it rested on is kept beside, and asked once a day, until no locked copy
// stands any more.
//
//   drawn    -> gone             nothing it rested on was removed, or something was destroyed
//   drawn    -> gone, remembered something was removed as confidential, or how it went can't be told: a locked copy may stay
//   remembered -> forgotten      something else of it was destroyed since, and its locked copy with that; or none stands
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { askHoldOf, destroyLocked, isLocked, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { clearGone, drawingHeld } from "./drawing.ts";
import { LOOKED_AGAIN } from "./limits.ts";
import { type CopiesState, getText, putText, runIn, type Shelf } from "./state.ts";
import { LOCKED_DRAWING, LOCKED_RESTS } from "./tables.ts";
import { json, keyOf } from "./values.ts";

/** How what a copy rested on went; `null` where that can't be told. */
// canon:8ghvb1 — Undetermined is a first-class answer
function wentOf({ composer }: CopiesState, rests: JsonValue): C.WayWent | null {
  try {
    return composer?.went(rests) ?? null;
  } catch {
    return null;
  }
}

/** Clears evidence that may no longer be shown, the way that what it was drawn from went. `deals` is what else the same
 *  commit keeps of the copy; it answers whether the copy stands as it did, and where it doesn't nothing is done. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export async function clearAsWent(shelf: Shelf, draft: string, deals: (tx: Transaction) => boolean): Promise<void> {
  const { state, store } = shelf;
  const held = drawingHeld(shelf, draft);
  const went = held === null ? null : wentOf(state, held.kept.rests);
  const clears = (remembers: boolean) =>
    shelf.write(null, (tx) => {
      if (!deals(tx)) return;
      clearGone(tx, shelf, draft);
      if (remembers && held !== null) remember(tx, shelf, held.name, held.kept.rests);
    });
  if (held === null || (went !== null && went.is !== "removed")) return clears(false);
  // Where the way can't be told it may follow something that a hold keeps, so nothing is destroyed while one stands: its
  // locked copy is known by its own name alone.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const ground = went?.ground ?? null;
  const follows = went?.follows ?? (held.name as Id<string>);
  await askHoldOf(store, { over: { form: "whole" }, follows, ...(ground && { ground }) }, () => clears(true));
  if (!isLocked(store, null)) shelf.write(null, (tx) => forget(tx, shelf, held.name));
}

function remember(tx: Transaction, shelf: Shelf, name: string, rests: JsonValue): void {
  putText(tx, shelf, LOCKED_RESTS, name, keyOf(rests));
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${LOCKED_DRAWING} (project, owner, again) VALUES (${shelf.project}, ${name}, ${shelf.state.now() + LOOKED_AGAIN})`,
  );
}
function forget(tx: Transaction, shelf: Shelf, name: string): void {
  putText(tx, shelf, LOCKED_RESTS, name, null);
  runIn(tx, sql`DELETE FROM ${LOCKED_DRAWING} WHERE project = ${shelf.project} AND owner = ${name}`);
}

/** When the first drawing of a project that went so is to be asked of again, in milliseconds; `null` where none is. */
export function lockedNext(shelf: Shelf): number | null {
  const row = shelf.row(sql`SELECT min(again) AS first FROM ${LOCKED_DRAWING} WHERE project = ${shelf.project}`);
  return row === null || row.first === null ? null : Number(row.first);
}
/** Asks of each whose time has come how all that it rested on went: where anything was destroyed since, so is its locked
 *  copy. Answers how many it asked of, `most` at the most. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function lookAtLocked(shelf: Shelf, most: number): number {
  const { state, store, project } = shelf;
  const due = shelf.rows(
    sql`SELECT owner FROM ${LOCKED_DRAWING} WHERE project = ${project} AND again <= ${state.now()} ORDER BY again LIMIT ${most}`,
  );
  for (const { owner } of due) {
    const name = String(owner);
    const rests = getText(shelf, LOCKED_RESTS, name);
    const went = rests === null ? null : wentOf(state, json<JsonValue>(rests));
    shelf.write(null, (tx) => {
      if (went?.is === "destroyed") destroyLocked(tx, name, went.ground, went.by);
      else if (isLocked(store, null)) {
        runIn(
          tx,
          sql`UPDATE ${LOCKED_DRAWING} SET again = ${state.now() + LOOKED_AGAIN} WHERE project = ${project} AND owner = ${name}`,
        );
        return;
      }
      forget(tx, shelf, name);
    });
  }
  return due.length;
}
