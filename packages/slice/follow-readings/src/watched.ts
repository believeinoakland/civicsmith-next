// Whether an address was watched from one instant to another with no change found, by what is read for the whole team.
import type { WatchedReader } from "@civicsmith/intake-review";
import { sql } from "@civicsmith/kernel-store";
import { foundCounts } from "@civicsmith/slice-operations";
import { addressKey } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { isTeamWide, State, standingOf } from "./state.ts";
import { ADDRESS, LOOK } from "./tables.ts";
import { type LookHeld, lookOf } from "./told.ts";
import { atOf, msOf } from "./values.ts";

// canon:c3bj1m — Contemporaneity is established by four routes, strongest first
// canon:m3nb22 — A count is a disclosure
export const watchedReader: typeof C.watchedReader = (handle): WatchedReader => {
  const state = State.of(handle);
  return (address, from, to) => {
    const key = addressKey(address);
    const rowsOf = new Map<string, number[]>();
    for (const row of state.rows(sql`SELECT n, followed, address FROM ${ADDRESS} WHERE form = ${key}`))
      if (addressKey(String(row.address)) === key)
        rowsOf.set(String(row.followed), [...(rowsOf.get(String(row.followed)) ?? []), Number(row.n)]);
    const said = standingOf(state, [...rowsOf.keys()]).map((one) =>
      one === null || !isTeamWide(one)
        ? null
        : watchedBy(spanOf(state, rowsOf.get(one.followed) ?? [], atOf(msOf(from)), atOf(msOf(to)))),
    );
    return said.includes(false) ? false : said.includes(true) ? true : null;
  };
};

/** The looks at an address, by its rows, from the last one at or before an instant to the first at or after another;
 *  none where one of those two was not made. */
function spanOf(state: State, rows: readonly number[], from: string, to: string): readonly LookHeld[] {
  const at = JSON.stringify(rows);
  const [ends] = state.rows(
    sql`SELECT (SELECT max(at) FROM ${LOOK} WHERE address IN (SELECT value FROM json_each(${at})) AND at <= ${from}) AS first,
               (SELECT min(at) FROM ${LOOK} WHERE address IN (SELECT value FROM json_each(${at})) AND at >= ${to}) AS last`,
  );
  if (ends?.first == null || ends.last == null) return [];
  return state
    .rows(
      sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address
          WHERE l.address IN (SELECT value FROM json_each(${at})) AND l.at >= ${String(ends.first)} AND l.at <= ${String(ends.last)} ORDER BY l.at, l.n`,
    )
    .map(lookOf);
}
/** What the looks of a span say: that each reached the source itself and found it unchanged; that one found a change or
 *  a removal; or neither. A copy that a member gave is their word, and no look at the source. */
function watchedBy(looks: readonly LookHeld[]): boolean | null {
  const judged = looks.filter(({ state }) => state === "judged");
  if (judged.some(({ look: { found } }) => found.found === "changed" || found.found === "removed")) return false;
  const isUnchanged = ({ look }: LookHeld): boolean =>
    look.found.found === "unchanged" &&
    look.because !== "member_gave" &&
    foundCounts(look.found, look.route) === "reached";
  return judged.length > 0 && judged.length === looks.length && judged.every(isUnchanged) ? true : null;
}
