// What is written of everything that happens to an edition, in the commit it happens in: the case's history; the feed
// the packages above read; and the count by which an act tells that the edition moved since it was read.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ImportAct, ImportChange } from "../contract.ts";
import { type ImportState, runIn, setReached } from "./state.ts";
import { CHANGE, DONE, EDITION, UNDER_HOLD } from "./tables.ts";
import { written } from "./values.ts";

type Of = { readonly imported: string; readonly edition: string | null; readonly number: number | null };
type Kept = {
  readonly did: ImportAct["did"];
  readonly by: Actor | null;
  readonly at: Instant;
  readonly said?: unknown;
  readonly act?: string | null;
  readonly flag?: string | null;
  readonly move?: number | null;
};
/** Keeps what was done to a case for its history. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepDone(tx: Transaction, { imported, edition, number }: Of, kept: Kept): void {
  const { did, by, at, said, act = null, flag = null, move = null } = kept;
  runIn(
    tx,
    sql`INSERT INTO ${DONE} (imported, edition, number, did, by_actor, at, said, act, flag, move) VALUES (${imported}, ${edition}, ${number}, ${did}, ${by}, ${at}, ${said === undefined ? null : written(said)}, ${act}, ${flag}, ${move})`,
  );
}

/** The next position of one of this package's feeds. It follows the clock and passes the last given, so that no two
 *  positions tell how much lies between them, and none is given again after a purge or in a copy put back. */
// canon:m3nb22 — A count is a disclosure
function nextPosition(state: ImportState, tx: Transaction, feed: "changed" | "under_hold"): number {
  const table = feed === "changed" ? CHANGE : UNDER_HOLD;
  const [last] = runIn(tx, sql`SELECT max(position) AS last FROM ${table}`);
  const position = Math.max(Number(last?.last ?? 0) + 1, (state.reached(`feed ${feed}`) ?? 0) + 1, state.now());
  setReached(tx, `feed ${feed}`, position);
  return position;
}

/** Keeps, for the package that keeps the holds, that something went while one stood or could not be asked. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function keepUnderHold(
  state: ImportState,
  tx: Transaction,
  { stands }: HoldAnswer,
  of: {
    readonly imported: string;
    readonly number: number | null;
    readonly ground: ExpungeGround["ground"];
    readonly by: Actor;
  },
): void {
  if (stands === false) return;
  const hold = stands === null ? "unknown" : "in_place";
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, imported, number, ground, by_actor, at, hold) VALUES (${nextPosition(state, tx, "under_hold")}, ${of.imported}, ${of.number}, ${of.ground}, ${of.by}, ${state.instant()}, ${hold})`,
  );
}

/** Tells the packages above that something happened to an edition. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export function tell(
  state: ImportState,
  tx: Transaction,
  of: { readonly imported: string; readonly edition: string; readonly number: number },
  happened: ImportChange["happened"],
  findings: readonly string[] | null,
  move: number | null = null,
): void {
  const position = nextPosition(state, tx, "changed");
  runIn(
    tx,
    sql`INSERT INTO ${CHANGE} (position, imported, edition, number, at, happened, findings, move) VALUES (${position}, ${of.imported}, ${of.edition}, ${of.number}, ${state.instant()}, ${happened}, ${findings === null ? null : written(findings)}, ${move})`,
  );
}

/** Says that an edition is no longer as a member who read it saw it. */
// canon:343836 — A write over a stale base is never silently applied
export const moved = (tx: Transaction, edition: string): void => {
  runIn(tx, sql`UPDATE ${EDITION} SET rev = rev + 1 WHERE edition = ${edition}`);
};
