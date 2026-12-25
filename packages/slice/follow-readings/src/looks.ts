// A look, from its asking to its judgement: its rows, what may follow what, and what is told of an address by the looks
// made there before: which version was served last, whether it is gone, and for how long it has failed. Each goes by
// when a look was made or a copy taken, never by the order of the rows.
import { documentFacts, transportOf } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type AddressCame,
  archiveDueFrom,
  type Found,
  foundCounts,
  REMOVAL_WINDOW_HOURS,
} from "@civicsmith/slice-operations";
import { addressKey } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { lookAgain, runIn, type State } from "./state.ts";
import { DUE, LOOK_STATES, type LookState, READING_STATES, type ReadingState } from "./states.ts";
import { ADDRESS, LOOK, READING } from "./tables.ts";
import { type LookHeld, lookOf } from "./told.ts";
import { msOf } from "./values.ts";

/** A look with what binds it: its reading, what is followed, its address's row, and the capture it waits on. */
export type LookKept = LookHeld & {
  readonly reading: string;
  readonly followed: C.FollowedId;
  readonly address: number;
  readonly request: string | null;
  /** Whether a version from before it was judged after it was, so that it is judged again. */
  readonly stale: boolean;
  /** The text of a policy that it told of the version it met, `null` for none. */
  readonly told: string | null;
};
export const keptOf = (row: Row): LookKept => ({
  ...lookOf(row),
  reading: String(row.reading),
  followed: String(row.followed) as C.FollowedId,
  address: Number(row.address),
  request: row.request === null || row.request === undefined ? null : String(row.request),
  stale: Number(row.stale) === 1,
  told: row.told === null || row.told === undefined ? null : String(row.told),
});
export function lookKept(state: State, n: number): LookKept | null {
  const [row] = state.rows(
    sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.n = ${n}`,
  );
  return row === undefined ? null : keptOf(row);
}

// ---- what follows what ----

/** What a look's row says beside its state, once something came of it. */
export type LookNow = {
  readonly found: Found;
  readonly request?: string | null;
  readonly route?: C.FollowLook["route"];
  readonly movedTo?: string | null;
  readonly document?: string | null;
  readonly isNew?: boolean;
  readonly before?: string | null;
  readonly wrote?: C.FollowWrote | null;
  readonly rows?: C.FollowReading["rows"];
  /** Whether what its document states is to be handed on; left out where it stays as it was. */
  readonly isDue?: boolean;
};
/** The word a look's row is found by: what it found, and of one that could not tell, why. */
const cameOf = (found: Found): string => (found.found === "indeterminate" ? found.why : found.found);

/** Moves a look on, where the table lets it go there and its row still stands as it was read, and answers whether it
 *  did. A look whose reading was cut has no row, so what comes for it writes nothing. */
export function moveLook(tx: Transaction, look: LookKept, to: LookState, now: LookNow): boolean {
  if (to !== look.state && !(LOOK_STATES[look.state] as readonly LookState[]).includes(to))
    throw new TypeError(`follow-readings: a look goes from ${look.state} to ${to}`);
  const had = look.look;
  const json = (value: unknown): string | null =>
    value === null || value === undefined ? null : JSON.stringify(value);
  const { found, request = look.request, route = had.route, movedTo = had.movedTo } = now;
  const {
    document = had.document,
    isNew = had.isNew,
    before = had.before,
    wrote = had.wrote,
    rows = look.rows,
    isDue,
  } = now;
  const written = runIn(
    tx,
    sql`UPDATE ${LOOK} SET state = ${to}, found = ${json(found)}, came = ${cameOf(found)}, request = ${request}, route = ${route}, moved_to = ${movedTo}, document = ${document}, is_new = ${isNew ? 1 : 0}, before = ${before}, wrote = ${wrote}, rows = ${json(rows)}, stale = 0,
        handed = CASE WHEN ${isDue === undefined ? 1 : 0} THEN handed ELSE ${isDue ? DUE : null} END
        WHERE n = ${look.n} AND state = ${look.state} AND came = ${cameOf(had.found)} RETURNING n`,
  );
  if (written.length > 0 && to !== "judged") lookAgain(tx, null);
  return written.length > 0;
}

/** Moves a reading on, where the table lets it go there. */
export function moveReading(
  tx: Transaction,
  reading: string,
  to: ReadingState,
  at: Instant,
  isWhole: boolean,
): boolean {
  const from = Object.entries(READING_STATES).flatMap(([state, next]) =>
    (next as readonly ReadingState[]).includes(to) ? [state] : [],
  );
  const settled = READING_STATES[to].length === 0 ? at : null;
  return (
    runIn(
      tx,
      sql`UPDATE ${READING} SET state = ${to}, settled = ${settled}, whole = ${isWhole ? 1 : 0} WHERE reading = ${reading}
          AND state IN (SELECT value FROM json_each(${JSON.stringify(from)})) RETURNING n`,
    ).length > 0
  );
}

/** Begins a look of a reading, whose address's row is given, or begins it again where a call was cut off before it
 *  knew what became of it. */
export function beginLook(
  tx: Transaction,
  look: {
    readonly reading: string;
    readonly followed: string;
    readonly address: number;
    readonly at: Instant;
    readonly by: Actor;
    readonly because: C.FollowLook["because"];
    readonly document?: string;
  },
): number {
  const { reading, followed, address, at, by, because, document = null } = look;
  runIn(
    tx,
    sql`DELETE FROM ${LOOK} WHERE reading = ${reading} AND address = ${address} AND state = 'asked' AND request IS NULL`,
  );
  const found = { found: "waiting", for: document === null ? "capture" : "safety_check", since: at } satisfies Found;
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LOOK} (reading, followed, address, at, by_actor, because, state, found, came, document)
        VALUES (${reading}, ${followed}, ${address}, ${at}, ${by}, ${because}, ${document === null ? "asked" : "waiting"}, ${JSON.stringify(found)}, 'waiting', ${document}) RETURNING n`,
  );
  if (document !== null) lookAgain(tx, null);
  return Number(row?.n);
}

/** Writes on a look what asking its address came to, and answers whether its row still stood. What found no version and
 *  no removal needs nothing more: it is judged. */
export function noteCame(tx: Transaction, look: LookKept, came: AddressCame, before: string | null): boolean {
  if (came.came === "refused")
    return moveLook(tx, look, "judged", { found: { found: "not_sent", why: came.code }, before });
  const { route, movedTo } = came;
  switch (came.came) {
    case "document": {
      const found = { found: "waiting", for: "safety_check", since: look.look.at } as const;
      const { document, isNew } = came;
      return moveLook(tx, look, "waiting", { found, route, movedTo, document, isNew, before, request: null });
    }
    case "open":
      return moveLook(tx, look, "asked", { found: came.found, route, movedTo, before, request: came.request });
    case "found": {
      const { found } = came;
      // A removal is told by the looks before it, each of which is judged first.
      const to = found.found === "removed" ? "waiting" : "judged";
      return moveLook(tx, look, to, { found, route, movedTo, before, request: null });
    }
  }
}

// ---- what the looks before one say ----

/** Where a look stands among those of its address. */
export type Place = Pick<LookKept, "followed" | "address" | "n"> & { readonly at: Instant };
export const placeOf = (look: LookKept): Place => ({ ...look, at: look.look.at });

const SOME = 20;
/** The rows of an address, as JSON. It counts as one in either scheme. */
function rowsOf(state: State, n: number): string {
  const rows = state.rows(
    sql`SELECT b.n, b.address, a.address AS asked FROM ${ADDRESS} a JOIN ${ADDRESS} b ON b.followed = a.followed AND b.form = a.form WHERE a.n = ${n}`,
  );
  const key = addressKey(String(rows[0]?.asked ?? ""));
  return JSON.stringify(rows.filter((row) => addressKey(String(row.address)) === key).map((row) => row.n));
}
/** The looks made at an address before a place, the latest first, whatever they came to. */
export function* looksBefore(state: State, place: Place): Generator<LookKept> {
  const same = rowsOf(state, place.address);
  for (let last: { readonly at: string; readonly n: number } = place; ; ) {
    const some = state
      .rows(
        sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address
            WHERE l.address IN (SELECT value FROM json_each(${same})) AND (l.at, l.n) < (${last.at}, ${last.n}) ORDER BY l.at DESC, l.n DESC LIMIT ${SOME}`,
      )
      .map(keptOf);
    yield* some;
    const end = some.at(-1);
    if (end === undefined || some.length < SOME) return;
    last = placeOf(end);
  }
}

/** The looks made at an address after a place that are judged already, the first first. There are some only where a look
 *  is judged late: its file was held out of use, its answer came late, or it is a copy taken before them. */
export const looksAfter = (state: State, place: Place): readonly LookKept[] =>
  state
    .rows(
      sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address
          WHERE l.address IN (SELECT value FROM json_each(${rowsOf(state, place.address)})) AND (l.at, l.n) > (${place.at}, ${place.n}) AND l.state = 'judged' ORDER BY l.at, l.n`,
    )
    .map(keptOf);

/** Whether a look met a version that its address served, one that may be used. */
export const isVersion = ({ look: { found, document } }: LookHeld): boolean =>
  document !== null && (found.found === "first" || found.found === "unchanged" || found.found === "changed");
/** Whether a look found the source at its address. One that a redirect led elsewhere did not. */
const isThere = ({ look: { found, route } }: LookHeld): boolean =>
  found.found !== "removed" && found.found !== "not_followed" && foundCounts(found, route) === "reached";

/** What some looks, one after another, say of their address: which version it served last, `null` where none met one, and
 *  whether it is gone, as `goneSince` tells it. */
export function saidBy(looks: readonly LookKept[]): { readonly document: string | null; readonly isGone: boolean } {
  let document: string | null = null;
  let first: Instant | null = null;
  let isGone = false;
  for (const look of looks) {
    if (look.look.found.found === "removed") {
      first ??= look.look.at;
      isGone ||= msOf(look.look.at) - msOf(first) >= REMOVAL_WINDOW_HOURS * 3_600_000;
    } else if (isThere(look)) [first, isGone] = [null, false];
    if (isVersion(look)) document = look.look.document;
  }
  return { document, isGone };
}

/** Whether two documents hold the same bytes. */
export function isSame(state: State, ctx: CallContext, a: string, b: string): boolean {
  if (a === b) return true;
  const [one, other] = heldDocuments(state.given.reviewing, ctx, [a, b] as Id<string>[]);
  return one != null && other != null && one.capture !== null && one.capture === other.capture;
}

export const isHeld = (state: State, document: string): boolean =>
  documentFacts(state.given.capturing, [document as Id<string>])[0] != null;

/** When a document was last fetched: when its source served it, or when the archive that gave it took it; `null` where
 *  it never was, or the call may not see it. */
function lastFetched(state: State, ctx: CallContext, document: string): Instant | null {
  const fetches = transportOf(state.given.capturing, ctx, document as Id<string>);
  const last = fetches.ok ? fetches.value.at(-1) : undefined;
  if (last === undefined) return null;
  return last.through.route === "archive" ? last.through.archivedAt : last.at;
}
/** When the version that a look met was served, as far as that look says. */
export const servedAt = (state: State, ctx: CallContext, look: LookKept): Instant =>
  (look.look.route === "archive" && look.look.document !== null ? lastFetched(state, ctx, look.look.document) : null) ??
  look.look.at;

/** The version served just before a place; the look that met it, or `null` for the copy a policy's text rests on, which
 *  counts from when it came in; and since when it was last served. */
export type Base = { readonly document: string; readonly met: LookKept | null; readonly served: Instant };

/** Which version was served just before a place: the one place that says so. A file held out of use was compared with
 *  nothing, so it is none; nor is one held no longer. */
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export function servedBefore(state: State, ctx: CallContext, one: C.Followed, place: Place): Base | null {
  let met: LookKept | null = null;
  for (const look of looksBefore(state, place)) {
    const { document } = look.look;
    if (look.state !== "judged" || !isVersion(look) || document === null || !isHeld(state, document)) continue;
    met = look;
    break;
  }
  if (one.reads.of === "policy") {
    const { text } = one.reads;
    const entered = documentFacts(state.given.capturing, [text])[0]?.entered;
    if (entered !== undefined && msOf(entered) <= msOf(place.at) && (met === null || msOf(entered) > msOf(met.look.at)))
      return { document: text, met: null, served: lastFetched(state, ctx, text) ?? entered };
  }
  if (met === null || met.look.document === null) return null;
  return { document: met.look.document, met, served: servedAt(state, ctx, met) };
}

/** The run of answers that an address is gone, up to a place: when the first came, and whether one has confirmed it
 *  already. A look or a given copy that found the source there ends it; an archive's copy says nothing of it, and one that
 *  a redirect led elsewhere did not find it there. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export function goneSince(state: State, place: Place): { readonly first: Instant; readonly isConfirmed: boolean } {
  let [first, isConfirmed] = [place.at, false];
  for (const earlier of looksBefore(state, place)) {
    const { state: stands, look } = earlier;
    if (look.found.found === "removed") {
      first = look.at;
      if (stands === "judged") isConfirmed ||= look.found.confirmed;
    } else if (stands === "judged" && isThere(earlier)) break;
  }
  return { first, isConfirmed };
}

/** The looks at an address that failed in a row, up to a place, the latest first. The team's own pacing, and what says
 *  nothing of the source, neither count nor end the run. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function failedBefore(state: State, place: Place): readonly LookKept[] {
  const failed: LookKept[] = [];
  for (const look of looksBefore(state, place)) {
    if (look.state !== "judged") continue;
    const counts = foundCounts(look.look.found, look.look.route);
    if (counts === "reached") break;
    if (counts === "failed") failed.push(look);
  }
  return failed;
}
/** The last look before a place at which the source failed, whatever came between; `null` where none did. */
export function lastFailed(state: State, place: Place): LookKept | null {
  for (const look of looksBefore(state, place))
    if (look.state === "judged" && foundCounts(look.look.found, look.look.route) === "failed") return look;
  return null;
}
/** Whether an archive may be asked for an address now, by this one thing's own looks there. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export function mayAskArchives(state: State, place: Place): boolean {
  const failed = failedBefore(state, place);
  const [last, first] = [failed[0], failed.at(-1)];
  if (last === undefined || first === undefined) return false;
  const run = { times: failed.length, first: first.look.at, last: last.look.at };
  const from = archiveDueFrom(state.given.operating, run);
  return from !== null && msOf(from) <= msOf(state.now());
}
