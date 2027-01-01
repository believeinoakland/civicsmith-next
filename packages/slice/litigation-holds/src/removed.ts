// What was removed under a hold: read from each package's feed, once, and owed to whoever placed a hold that reached it
// at the instant of the act (rule: how a removal under a hold is told).
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { isTie, type Reached, reaching } from "./reach.ts";
import { keep, runIn, State, tieOf } from "./state.ts";
import { REACHED, REMOVED } from "./tables.ts";
import { accept, eachInTurn, refuse, textOf } from "./values.ts";

/** What follows the name of a feed in `source`, of a removal that left a locked copy. */
const LOCKED = "/locked";
const feedOf = (name: string): string => `feed/removed/${name}`;

export const registerRemovedUnderHold: typeof C.registerRemovedUnderHold = (handle, name, source) => {
  const { removals, hasBegun } = State.of(handle);
  if (hasBegun || removals.has(name)) return refuse("source_taken");
  removals.set(name, source);
  return accept(true);
};

export const hasRemovals = (state: State): boolean =>
  eachInTurn(state.removals, ([name, source]) => source(state.kept(feedOf(name)), 1).removed.length > 0);

/** The holds that reached what a removal took, each once. One that only went out of sight is told of by what a hold
 *  covers alone. */
function reachedBy(state: State, { over, also = [], at, isLocked = false }: C.RemovedUnderHold): readonly string[] {
  const reach = reaching(state, at);
  const all = [over, ...also].flatMap((one): readonly Reached[] => reach(one));
  return [...new Set((isLocked ? all.filter(isTie) : all).map(({ hold }) => hold.hold))];
}
/** What tells one removal: what follows a document's goes in commits of its own, and is that one's too. It is sealed, and
 *  tells nothing of what went. */
const ofOne = (state: State, { over, by, isLocked = false }: C.RemovedUnderHold, at: string): string =>
  over === null ? at : tieOf(state, JSON.stringify([over, by, isLocked]));
/** For how long what follows a removal is taken to be of it. */
const FOLLOWS = 2 * 86_400_000;

/** Takes a batch of each feed: whose holds are owed word of it, and how far it was read, in one commit. Each feed
 *  gets its batch at every turn, though another fails or has much. Answers whether there was any. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function takeRemovals(state: State, most: number): boolean {
  return eachInTurn(state.removals, ([name, source]) => {
    const after = state.kept(feedOf(name));
    const { removed, next } = source(after, most);
    if (removed.length === 0) return false;
    if (next === null || next === after) throw new TypeError(`litigation-holds: the feed of ${name} doesn't go on`);
    const owed = removed.flatMap((one, i) => {
      if (one.ground !== "unlawful_to_hold" && !one.isLocked) return [];
      const holds = reachedBy(state, one);
      // Where the hold couldn't be asked then, it can be now; and where none reached the thing nobody is owed word.
      if (holds.length === 0 && (one.hold === "unknown" || one.isLocked)) return [];
      const at = `${after ?? ""}/${i}`;
      return [{ one, line: `${ofOne(state, one, at)}:${at}`, holds }];
    });
    state.transact(null, (tx) => {
      for (const { one, line, holds } of owed) {
        const since = new Date(Date.parse(one.at) - FOLLOWS).toISOString();
        const source = one.isLocked ? `${name}${LOCKED}` : name;
        const [before] = runIn(
          tx,
          sql`SELECT n FROM ${REMOVED} WHERE source = ${source} AND substr(line, 1, instr(line, ':')) = ${line.slice(0, line.indexOf(":") + 1)} AND at > ${since} LIMIT 1`,
        );
        const [row] =
          before !== undefined
            ? [before]
            : runIn(
                tx,
                sql`INSERT INTO ${REMOVED} (source, line, by_actor, at) VALUES (${source}, ${line}, ${one.by}, ${one.at}) RETURNING n`,
              );
        for (const hold of holds)
          runIn(
            tx,
            sql`INSERT INTO ${REACHED} (removed, hold) VALUES (${Number(row?.n)}, ${hold}) ON CONFLICT DO NOTHING`,
          );
      }
      keep(tx, feedOf(name), next);
      return accept(true);
    });
    return true;
  });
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
  /** Whether it went out of sight, and was not destroyed. */
  readonly isLocked: boolean;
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
    isLocked: String(source).endsWith(LOCKED),
  }));
}
