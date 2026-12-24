// What this package keeps of the feeds it reads, each read on to its end at every asking, so that an answer never waits
// for the consumer: since when a conflict stands, which filings contest an edition, and which case an imported edition
// is of.

import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type ContradictionChanged,
  type ContradictionPosition,
  contradictionsChangedAfter,
} from "@civicsmith/slice-contradiction";
import { type DocketMoved, type DocketPosition, docketMovedAfter } from "@civicsmith/slice-docket";
import { type ImportChange, type ImportFeedPosition, importChangesAfter } from "@civicsmith/slice-import";
import type { EditionRef } from "@civicsmith/slice-publication";
import { runIn, type UnderstandingState } from "./state.ts";
import { CONFLICT, CONTEST, IMPORTED } from "./tables.ts";
import { bit, textOrNull } from "./values.ts";

export const FEED = {
  conflicts: "conflicts",
  docket: "docket",
  imports: "imports",
} as const;

type Paged<T> = { readonly items: readonly T[]; readonly next: number | null };
/** Every change after the last one read, to the feed's end. */
function toTheEnd<T>(from: number | null, read: (after: number | null) => Paged<T>): readonly T[] {
  const all: T[] = [];
  for (let after = from; ; ) {
    const { items, next } = read(after);
    all.push(...items);
    if (next === null || next === after) return all;
    after = next;
  }
}

// ---- conflicts ----

export const conflictsAfter = (state: UnderstandingState, after: number | null, limit: number) => {
  const { contradictions } = state.given;
  const { changes, next } = contradictionsChangedAfter(contradictions, after as ContradictionPosition | null, limit);
  return { items: changes, next };
};
/** Since when a conflict stands, kept through a resolution that left both sides held, and since when a side of it has
 *  been found wrong. */
type Conflict = { readonly stands: string | null; readonly ended: boolean; readonly wrong: string | null };
const NONE: Conflict = { stands: null, ended: false, wrong: null };
function moved(was: Conflict, { weight, state, stale, at }: ContradictionChanged): Conflict {
  if (stale !== null) return { stands: null, ended: false, wrong: was.wrong ?? at };
  if (weight === "lead" || state === "dismissed") return NONE;
  if (state === "resolved") return { stands: was.stands ?? at, ended: true, wrong: null };
  return { stands: was.stands === null || was.ended ? at : was.stands, ended: false, wrong: null };
}
const conflictHeld = (state: UnderstandingState, candidate: string): Conflict => {
  const row = state.row(sql`SELECT * FROM ${CONFLICT} WHERE candidate = ${candidate}`);
  return row === null ? NONE : { stands: textOrNull(row.stands), ended: bit(row.ended), wrong: textOrNull(row.wrong) };
};
export function conflictNow(state: UnderstandingState, candidate: string): Conflict {
  const rest = toTheEnd(state.reached(FEED.conflicts), (after) => conflictsAfter(state, after, 500));
  return rest.filter((one) => one.candidate === candidate).reduce(moved, conflictHeld(state, candidate));
}
export function keepConflict(state: UnderstandingState, tx: Transaction, change: ContradictionChanged): void {
  const { stands, ended, wrong } = moved(conflictHeld(state, change.candidate), change);
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${CONFLICT} (candidate, stands, ended, wrong) VALUES (${change.candidate}, ${stands}, ${ended ? 1 : 0}, ${wrong})`,
  );
}

// ---- filings ----

export const docketAfter = (state: UnderstandingState, after: number | null, limit: number) => {
  const { moved: items, next } = docketMovedAfter(state.given.docket, after as DocketPosition | null, limit);
  return { items, next };
};
type Contest = { readonly filing: string; readonly since: string | null };
/** The filings that contest an edition, by the word of the members who filed them. */
// canon:3r4djs — How responses are found and placed after publication
export function contestsOf(state: UnderstandingState, { case: of, edition }: EditionRef): readonly Contest[] {
  const held = new Map(
    state
      .rows(sql`SELECT filing, since FROM ${CONTEST} WHERE of_case = ${of} AND edition = ${edition} ORDER BY filing`)
      .map((row) => [String(row.filing), textOrNull(row.since)]),
  );
  for (const one of toTheEnd(state.reached(FEED.docket), (after) => docketAfter(state, after, 500))) {
    if (one.happened !== "contests") continue;
    if (one.case !== of || one.edition !== edition) held.delete(one.filing);
    else held.set(one.filing, one.stands ? (held.get(one.filing) ?? one.at) : null);
  }
  return [...held].flatMap(([filing, since]) => (since === null ? [] : [{ filing, since }]));
}
export function keepContest(state: UnderstandingState, tx: Transaction, change: DocketMoved): void {
  if (change.happened !== "contests") return;
  const { filing, case: of, edition, stands, at } = change;
  const was = state.row(
    sql`SELECT since FROM ${CONTEST} WHERE filing = ${filing} AND of_case = ${of} AND edition = ${edition}`,
  );
  const since = stands ? (textOrNull(was?.since) ?? at) : null;
  runIn(
    tx,
    sql`INSERT OR REPLACE INTO ${CONTEST} (filing, of_case, edition, since) VALUES (${filing}, ${of}, ${edition}, ${since})`,
  );
}

// ---- other teams' editions ----

export const importsAfter = (state: UnderstandingState, after: number | null, limit: number) =>
  importChangesAfter(state.given.importing, after as ImportFeedPosition | null, limit);
/** The case and the number of an imported edition, by the id a leg names it by. */
export function importedOf(
  state: UnderstandingState,
  edition: string,
): { readonly imported: string; readonly edition: number } | null {
  const row = state.row(sql`SELECT imported, number FROM ${IMPORTED} WHERE edition = ${edition}`);
  if (row !== null) return { imported: String(row.imported), edition: Number(row.number) };
  const rest = toTheEnd(state.reached(FEED.imports), (after) => importsAfter(state, after, 500));
  const found = rest.find((one) => one.edition === edition);
  return found === undefined ? null : { imported: found.at.imported, edition: found.at.edition };
}
export function keepImported(tx: Transaction, { edition, at }: ImportChange): void {
  runIn(
    tx,
    sql`INSERT OR IGNORE INTO ${IMPORTED} (edition, imported, number) VALUES (${edition}, ${at.imported}, ${at.edition})`,
  );
}
