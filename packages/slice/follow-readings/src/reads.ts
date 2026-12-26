// What a call is told of the readings of something followed: the readings, the looks they made, and the versions served.
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { documentSight, followedSeen, pauseNow, placeAfter, positionAt, State } from "./state.ts";
import { ADDRESS, LOOK, READING } from "./tables.ts";
import { isLookSeen, lookOf, readingHeld, readingsHeld, readingTold, versionRuns } from "./told.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** A page of what a call may see, in an order that yields each thing with its place, a text of one-byte characters. The
 *  first thing past the page says that more follows. */
function pageOf<T>(
  state: State,
  list: string,
  all: Iterable<{ readonly item: T; readonly place: string }>,
  limit: number,
): C.FollowingPage<T> {
  const paused = pauseNow(state);
  const items: T[] = [];
  let last = "";
  for (const { item, place } of all) {
    if (items.length === limitOf(limit, OPERATIONS_PAGE_MAX))
      return { items, next: positionAt(state, list, last), paused };
    items.push(item);
    last = place;
  }
  return { items, next: null, paused };
}

type PageAsked = { readonly followed: string; readonly after: string | null; readonly limit: number };

// canon:sygewt — Every look is recorded, including one that found nothing
export async function readingsRun(state: State, ctx: CallContext, { followed, after, limit }: PageAsked) {
  const one = followedSeen(state, ctx, followed);
  if (one === null) return refuse("follow_unknown");
  const list = `readings\n${followed}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  // A place is a reading's own id, which was told with it.
  const [at] = state.rows(
    sql`SELECT taken, n FROM ${READING} WHERE reading = ${from.value} AND followed = ${followed}`,
  );
  if (from.value !== null && at === undefined) return refuse("position_malformed");
  const place = at === undefined ? null : { taken: String(at.taken), n: Number(at.n) };
  const readings = function* () {
    for (const held of readingsHeld(state, documentSight(state, ctx), followed, place))
      yield { item: readingTold(held), place: held.reading };
  };
  return accept(pageOf(state, list, readings(), limit));
}

const SOME = 100;
/** The looks of something followed, or of one reading of it, that the call may see, newest first, after a place. */
function* looksHeld(
  state: State,
  sees: (document: string) => boolean,
  followed: string,
  reading: string | null,
  after: { readonly at: string; readonly n: number } | null,
): Generator<{ readonly item: C.FollowLook; readonly place: string }> {
  for (let last = after; ; ) {
    const rows = state.rows(
      sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${followed}
          AND (${reading} IS NULL OR l.reading = ${reading}) AND (${last?.at ?? null} IS NULL OR (l.at, l.n) < (${last?.at ?? null}, ${last?.n ?? null}))
          ORDER BY l.at DESC, l.n DESC LIMIT ${SOME}`,
    );
    for (const row of rows) {
      const held = lookOf(row);
      const { at, address } = held.look;
      if (isLookSeen(sees, held))
        yield { item: held.look, place: JSON.stringify([String(row.reading), at, encodeURIComponent(address)]) };
    }
    const end = rows.at(-1);
    if (end === undefined || rows.length < SOME) return;
    last = { at: String(end.at), n: Number(end.n) };
  }
}
/** Where a look stood, by what was told with it. One that was cut since has left its instant, and those of that instant
 *  are told again before one is left out. */
function lookPlace(state: State, place: string): { readonly at: string; readonly n: number } {
  const [reading, at, address] = JSON.parse(place) as readonly [string, string, string];
  const [row] = state.rows(
    sql`SELECT l.n FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${reading} AND l.at = ${at} AND a.address = ${decodeURIComponent(address)}`,
  );
  return { at, n: Number(row?.n ?? Number.MAX_SAFE_INTEGER) };
}

// canon:sygewt — Every look is recorded, including one that found nothing
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export async function looksRun(
  state: State,
  ctx: CallContext,
  { followed, reading, after, limit }: PageAsked & { readonly reading: string | null },
) {
  const one = followedSeen(state, ctx, followed);
  if (one === null) return refuse("follow_unknown");
  const sees = documentSight(state, ctx);
  const [row] = state.rows(sql`SELECT * FROM ${READING} WHERE reading = ${reading} AND followed = ${followed}`);
  if (reading !== null && (row === undefined || readingHeld(state, sees, row) === null))
    return refuse("reading_unknown");
  const list = `looks\n${followed}\n${reading ?? ""}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const place = from.value === null ? null : lookPlace(state, from.value);
  return accept(pageOf(state, list, looksHeld(state, sees, followed, reading, place), limit));
}

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export const versionsServed: typeof C.versionsServed = (handle, ctx, followed, after, limit) => {
  const state = State.of(handle);
  if (followedSeen(state, ctx, followed) === null) return refuse("follow_unknown");
  const list = `versions\n${followed}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const runs = versionRuns(state, documentSight(state, ctx), followed);
  const placed = runs
    .flatMap((run, i) => {
      if (run.judged === null || run.before === null) return [];
      const now = { document: run.document as C.VersionServed["now"]["document"], at: run.at };
      const earlier = runs
        .slice(0, i)
        .findLast(({ address, document }) => address === run.address && document === run.before);
      // The copy that a policy's text rests on was brought in by a member, and is told by when that was.
      const entered = documentFacts(state.given.capturing, [run.before as Id<string>])[0]?.entered;
      const before = {
        document: run.before as C.VersionServed["before"]["document"],
        at: earlier?.at ?? entered ?? (run.at as Instant),
      };
      return [{ item: { before, now, judged: run.judged }, place: `${run.at} ${run.document}` }];
    })
    .sort((a, b) => (a.place < b.place ? 1 : a.place > b.place ? -1 : 0));
  const rest = placed.filter(({ place }) => from.value === null || place < from.value);
  return accept(pageOf(state, list, rest, limit));
};
