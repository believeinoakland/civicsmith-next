// What was removed under a hold: read from each package's feed, once, and owed to whoever placed a hold that reached it
// at the instant of the act (rule: how a removal under a hold is told).
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { reaching } from "./reach.ts";
import { keep, runIn, State } from "./state.ts";
import { REACHED, REMOVED } from "./tables.ts";
import { accept, refuse, textOf } from "./values.ts";

const feedOf = (name: string): string => `feed/removed/${name}`;

export const registerRemovedUnderHold: typeof C.registerRemovedUnderHold = (handle, name, source) => {
  const { removals, hasBegun } = State.of(handle);
  if (hasBegun || removals.has(name)) return refuse("source_taken");
  removals.set(name, source);
  return accept(true);
};

export const hasRemovals = (state: State): boolean =>
  [...state.removals].some(([name, source]) => source(state.kept(feedOf(name)), 1).removed.length > 0);

/** Takes a batch of each feed: whose holds are owed word of it, and how far it was read, in one commit. A feed is never
 *  behind another, since each gets its batch at every turn. Answers whether there was any. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function takeRemovals(state: State, most: number): boolean {
  let some = false;
  for (const [name, source] of state.removals) {
    const after = state.kept(feedOf(name));
    const { removed, next } = source(after, most);
    if (removed.length === 0) continue;
    if (next === null || next === after) throw new TypeError(`litigation-holds: the feed of ${name} doesn't go on`);
    some = true;
    const owed = removed.flatMap((one, i) => {
      if (one.ground !== "unlawful_to_hold") return [];
      const holds = reaching(state, one.at)(one.over).map(({ hold }) => hold.hold);
      // Where the hold couldn't be asked then, it can be now; and where none reached the thing nobody is owed word.
      return holds.length === 0 && one.hold === "unknown" ? [] : [{ one, line: `${after ?? ""}/${i}`, holds }];
    });
    state.transact(null, (tx) => {
      for (const { one, line, holds } of owed) {
        const [row] = runIn(
          tx,
          sql`INSERT INTO ${REMOVED} (source, line, by_actor, at) VALUES (${name}, ${line}, ${one.by}, ${one.at}) RETURNING n`,
        );
        for (const hold of holds)
          runIn(tx, sql`INSERT INTO ${REACHED} (removed, hold) VALUES (${Number(row?.n)}, ${hold})`);
      }
      keep(tx, feedOf(name), next);
      return accept(true);
    });
  }
  return some;
}

/** Sets one feed at a place, and answers whether more follows there: so a copy put back begins at each feed's end, and
 *  tells nothing old again. */
export function skipRemovals(state: State, name: string, most: number): boolean {
  const source = state.removals.get(name);
  if (source === undefined) return false;
  const { removed, next } = source(state.kept(feedOf(name)), most);
  if (removed.length === 0 || next === null) return false;
  state.transact(null, (tx) => {
    keep(tx, feedOf(name), next);
    return accept(true);
  });
  return true;
}

/** A removal that is told: what it is known by here, by whom and when, and the holds that reached what it took. */
export type Told = {
  readonly id: string;
  readonly by: string | null;
  readonly at: Instant;
  readonly holds: readonly string[];
};
export function removalsTold(state: State): readonly Told[] {
  const reached = new Map<number, string[]>();
  for (const { removed, hold } of state.rows(sql`SELECT removed, hold FROM ${REACHED} ORDER BY rowid`))
    reached.set(Number(removed), [...(reached.get(Number(removed)) ?? []), String(hold)]);
  return state.rows(sql`SELECT * FROM ${REMOVED} ORDER BY n`).map(({ n, source, line, by_actor, at }) => ({
    id: `${source}/${line}`,
    by: textOf(by_actor),
    at: String(at) as Instant,
    holds: reached.get(Number(n)) ?? [],
  }));
}
