// What is written of everything that happens to an edition, in the commit it happens in: the case's history; the feed
// the packages above read; and the count by which an act tells that the edition moved since it was read.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, type HoldAnswer, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EditionInHand } from "@civicsmith/slice-import-keeping";
import type { ImportAct, ImportChange } from "../contract.ts";
import { type ImportState, runIn, setReached } from "./state.ts";
import { APPLIED_UNDER_HOLD, CHANGE, DONE, ENTRY_UNDER_HOLD, REV, UNDER_HOLD } from "./tables.ts";
import { written } from "./values.ts";

type Of = { readonly imported: string; readonly edition: string | null; readonly number: number | null };
/** What the history and the feed are told a thing is of that happened to an edition. */
export const ofEdition = ({ imported, id, edition }: Pick<EditionInHand, "imported" | "id" | "edition">) => ({
  imported,
  edition: id,
  number: edition,
});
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

const FEEDS = {
  changed: CHANGE,
  under_hold: UNDER_HOLD,
  entry_under_hold: ENTRY_UNDER_HOLD,
  applied_under_hold: APPLIED_UNDER_HOLD,
} as const;
/** The next position of one of this package's feeds. It follows the clock and passes the last given, so that no two
 *  positions tell how much lies between them, and none is given again after a purge or in a copy put back. */
// canon:m3nb22 — A count is a disclosure
function nextPosition(state: ImportState, tx: Transaction, feed: keyof typeof FEEDS): number {
  const table = FEEDS[feed];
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
  { ground, by }: { readonly ground: ExpungeGround["ground"]; readonly by: Actor },
  of:
    | { readonly imported: string; readonly number: number | null }
    | { readonly imported: string; readonly entry: number }
    | { readonly application: string; readonly project: string | null },
): void {
  if (stands === false) return;
  const hold = stands === null ? "unknown" : "in_place";
  const at = state.instant();
  if ("application" in of) {
    const position = nextPosition(state, tx, "applied_under_hold");
    runIn(
      tx,
      sql`INSERT INTO ${APPLIED_UNDER_HOLD} (position, application, project, ground, by_actor, at, hold) VALUES (${position}, ${of.application}, ${of.project}, ${ground}, ${by}, ${at}, ${hold})`,
    );
  } else if ("entry" in of) {
    const position = nextPosition(state, tx, "entry_under_hold");
    runIn(
      tx,
      sql`INSERT INTO ${ENTRY_UNDER_HOLD} (position, imported, entry, ground, by_actor, at, hold) VALUES (${position}, ${of.imported}, ${of.entry}, ${ground}, ${by}, ${at}, ${hold})`,
    );
  } else {
    const position = nextPosition(state, tx, "under_hold");
    runIn(
      tx,
      sql`INSERT INTO ${UNDER_HOLD} (position, imported, number, ground, by_actor, at, hold) VALUES (${position}, ${of.imported}, ${of.number}, ${ground}, ${by}, ${at}, ${hold})`,
    );
  }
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
  runIn(
    tx,
    sql`INSERT INTO ${REV} (edition, rev) VALUES (${edition}, 1) ON CONFLICT (edition) DO UPDATE SET rev = rev + 1`,
  );
};
export const revOf = (state: ImportState, edition: string): number =>
  Number(state.row(sql`SELECT rev FROM ${REV} WHERE edition = ${edition}`)?.rev ?? 0);
