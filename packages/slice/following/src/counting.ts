// The looks as they are kept: how each counts in a run of failures, since when a source has answered that there is
// nothing at an address, and which version was served there just before.

import type { Instant } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Found, FoundRemoved } from "@civicsmith/slice-operations";
import { REMOVAL_WINDOW_HOURS } from "@civicsmith/slice-operations";
import type { FollowingState } from "./state.ts";
import { LOOK } from "./tables.ts";
import { at, HOUR, isSet, json, textOrNull } from "./values.ts";

export const foundOf = (row: Row): Found => json<Found>(row.found);

/** How many looks are read from storage at a time. */
const BATCH = 50;

/** The looks at something followed, newest first, from before the one given. */
export function* looksBefore(state: FollowingState, followed: string, before: number): Generator<Row> {
  for (let from = before; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${LOOK} WHERE followed = ${followed} AND look < ${from} ORDER BY look DESC LIMIT ${BATCH}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    from = Number(last.look);
  }
}

/** The looks at one address, newest first, from before the one given. */
export function* looksAt(state: FollowingState, followed: string, key: string, before: number): Generator<Row> {
  for (let from = before; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${key} AND look < ${from} ORDER BY look DESC LIMIT ${BATCH}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    from = Number(last.look);
  }
}

/** Whether what could not be told was the source's answer: that the team's own browser or copy stopped is none. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const isAnswered = (row: Row): boolean => {
  const found = foundOf(row);
  return found.found === "indeterminate" && found.why !== "browser_stopped" && found.why !== "capture_stopped";
};

/** What a look reached: something that can be read; nothing that can, whatever the source did; nothing, since our own
 *  pacing held it back or our own browser or copy stopped at it; or it says nothing of the source, or nothing yet. */
// canon:mz962p — A follow that is not being read says so, with the reason, wherever follows are listed
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
export function reachOf(row: Row): "read" | "unread" | "held" | "silent" {
  switch (String(row.word)) {
    case "held_back":
      return "held";
    case "refused":
    case "unreachable":
    case "not_followed":
    case "not_taken":
    case "removed":
      return "unread";
    case "not_sent":
      return "silent";
    case "indeterminate":
      return isAnswered(row) ? "unread" : "held";
    case "waiting":
      return row.document === null ? "silent" : "read";
    default:
      return "read";
  }
}

const SERVED: readonly string[] = ["first", "unchanged", "changed", "not_taken"];

/** Whether a look found the source serving something at its address, whether or not it was taken in or could be told
 *  from what is held. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export const wasServed = (row: Row): boolean =>
  row.route !== "archive" &&
  (SERVED.includes(String(row.word)) || row.document !== null || (row.word === "indeterminate" && isAnswered(row)));

/** Whether the source answered at all, so that it was reached. */
export const wasReached = (row: Row): boolean =>
  wasServed(row) || row.word === "removed" || row.word === "refused" || row.word === "not_followed";

/** From when an archive may be asked for an address by what is followed's own looks alone, or `null` while it may not:
 *  a run of failures that long. */
export function failuresAt(state: FollowingState, followed: string, key: string): readonly number[] {
  const failures: number[] = [];
  for (const row of looksAt(state, followed, key, Number.MAX_SAFE_INTEGER)) {
    if (row.word === "refused" || row.word === "unreachable") failures.push(Number(row.at_ms));
    else if (wasServed(row) || row.word === "removed") break;
  }
  return failures;
}

/** What a source that answered "not found" or "gone" now is said to have done: removed first when it first answered so
 *  with no look between that found it there, and confirmed once a day has passed since. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export function removedAs(
  state: FollowingState,
  followed: string,
  look: { readonly key: string; readonly at: number },
  status: 404 | 410,
): FoundRemoved {
  let first = look.at;
  for (const row of looksAt(state, followed, look.key, Number.MAX_SAFE_INTEGER)) {
    if (Number(row.at_ms) > look.at) continue;
    if (row.word === "removed") first = Number(row.at_ms);
    else if (wasServed(row)) break;
  }
  return { found: "removed", status, first: at(first), confirmed: look.at - first >= REMOVAL_WINDOW_HOURS * HOUR };
}

/** Whether a removal was told of at an address, nothing having been served there since. */
export function isRemovalTold(state: FollowingState, followed: string, key: string, before: number): boolean {
  for (const row of looksAt(state, followed, key, before)) {
    if (row.word === "removed" && isSet(row.told)) return true;
    if (wasServed(row)) return false;
  }
  return false;
}

/** The version served at an address just before a look, or `null` for none. An archive's copy counts only where it was the
 *  first there, or told of a change. */
export function servedBefore(state: FollowingState, followed: string, key: string, before: number): string | null {
  const row = state.row(
    sql`SELECT document FROM ${LOOK} WHERE followed = ${followed} AND address_key = ${key} AND look < ${before} AND document IS NOT NULL AND (route IS NOT 'archive' OR told = 1 OR word = 'first') ORDER BY look DESC LIMIT 1`,
  );
  return textOrNull(row?.document);
}

/** An instant as a row keeps it. */
export const instantIn = (value: unknown): Instant => String(value) as Instant;
