// What is told a call of the readings of something followed. Every figure is worked out from the looks the call may see,
// at each asking; none is kept.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type Found, foundCounts } from "@civicsmith/slice-operations";
import { OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { progressOf } from "./bodies.ts";
import {
  ASKED_MOST,
  documentSight,
  kindOf,
  pauseNow,
  placeAfter,
  positionAt,
  State,
  seenOf,
  standingOf,
} from "./state.ts";
import { DUE, type LookState, NOTHING_READ, OUR_OWN, type ReadingState } from "./states.ts";
import { ADDRESS, LOOK, READING, TURN } from "./tables.ts";
import { endsOpen, placed, runningAs } from "./turns.ts";
import { accept, limitOf } from "./values.ts";

/** A look as the contract tells it, with what is told of it beside: its row, where it stands, and what its rows show and
 *  what was handed on of it. */
export type LookHeld = {
  readonly n: number;
  readonly state: LookState;
  readonly look: C.FollowLook;
  readonly rows: C.FollowReading["rows"];
  readonly handed: C.HandedOn | null;
};
/** What was handed on of a look's document; `null` for nothing, and while that is still to be done. */
export const handedOf = (value: unknown): C.HandedOn | null => (value === DUE ? null : jsonOf(value));
const orNull = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
const jsonOf = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : JSON.parse(String(value));

/** A look of a row of `look` joined with its address (`asked`). */
export const lookOf = (row: Row): LookHeld => ({
  n: Number(row.n),
  state: String(row.state) as LookState,
  look: {
    at: String(row.at) as Instant,
    as: String(row.by_actor) as Actor,
    because: String(row.because) as C.FollowLook["because"],
    address: String(row.asked),
    movedTo: orNull(row.moved_to),
    route: orNull(row.route) as C.FollowLook["route"],
    found: JSON.parse(String(row.found)) as Found,
    before: orNull(row.before) as C.FollowLook["before"],
    document: orNull(row.document) as C.FollowLook["document"],
    isNew: Number(row.is_new) === 1,
    wrote: orNull(row.wrote) as C.FollowLook["wrote"],
  },
  rows: jsonOf(row.rows),
  handed: handedOf(row.handed),
});
export const isLookSeen = (sees: (document: string) => boolean, { look }: LookHeld): boolean =>
  (look.before === null || sees(look.before)) && (look.document === null || sees(look.document));

/** A reading as it is kept, with those of its looks that the call may see. */
export type ReadingHeld = {
  readonly n: number;
  readonly reading: string;
  readonly taken: Instant;
  readonly state: ReadingState;
  readonly began: Instant;
  readonly settled: Instant | null;
  readonly as: Actor;
  readonly because: C.FollowReading["because"];
  readonly whole: boolean;
  readonly looks: readonly LookHeld[];
};

/** A reading with its looks that the call may see, or `null` where it made some and the call may see none of them. */
// canon:m3nb22 — A count is a disclosure
export function readingHeld(state: State, sees: (document: string) => boolean, row: Row): ReadingHeld | null {
  const all = state
    .rows(
      sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${String(row.reading)} ORDER BY l.n`,
    )
    .map(lookOf);
  const looks = all.filter((look) => isLookSeen(sees, look));
  if (all.length > 0 && looks.length === 0) return null;
  return {
    n: Number(row.n),
    reading: String(row.reading),
    taken: String(row.taken) as Instant,
    state: String(row.state) as ReadingState,
    began: String(row.began) as Instant,
    settled: orNull(row.settled) as Instant | null,
    as: String(row.by_actor) as Actor,
    because: String(row.because) as C.FollowReading["because"],
    whole: Number(row.whole) === 1,
    looks,
  };
}

const SOME = 20;
/** The readings of something followed that the call may see, newest first, after a place in that order. */
export function* readingsHeld(
  state: State,
  sees: (document: string) => boolean,
  followed: string,
  after: { readonly taken: string; readonly n: number } | null = null,
): Generator<ReadingHeld> {
  for (let last = after; ; ) {
    const rows = state.rows(
      last === null
        ? sql`SELECT * FROM ${READING} WHERE followed = ${followed} ORDER BY taken DESC, n DESC LIMIT ${SOME}`
        : sql`SELECT * FROM ${READING} WHERE followed = ${followed} AND (taken, n) < (${last.taken}, ${last.n}) ORDER BY taken DESC, n DESC LIMIT ${SOME}`,
    );
    for (const row of rows) {
      const held = readingHeld(state, sees, row);
      if (held !== null) yield held;
    }
    const end = rows.at(-1);
    if (end === undefined || rows.length < SOME) return;
    last = { taken: String(end.taken), n: Number(end.n) };
  }
}

const sumOf = <K extends string>(all: readonly Readonly<Record<K, number>>[], keys: readonly K[]): Record<K, number> =>
  Object.fromEntries(keys.map((key) => [key, all.reduce((sum, one) => sum + one[key], 0)])) as Record<K, number>;

/** Whether a look that names a document met something new: not where the bytes were those before, under whatever id, nor
 *  where an archive's copy was no newer than what the source had served. */
const isServedNew = ({ document, before, found, route }: C.FollowLook): boolean =>
  document !== before &&
  !(found.found === "unchanged" && found.by === "same_bytes") &&
  !(route === "archive" && !["waiting", "first", "unchanged", "changed", "indeterminate"].includes(found.found));

/** What a reading comes to for a call: the one place where its figures are made, over the looks it holds. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export function readingTold(held: ReadingHeld): C.FollowReading {
  const { looks } = held;
  const compared = looks.flatMap(({ rows }) => (rows === null ? [] : [rows]));
  // Where one address's rows couldn't be compared, no sum over the others says what the reading shows.
  const why = compared.find((rows) => "why" in rows);
  const counts = compared.flatMap((rows) => ("why" in rows ? [] : [rows]));
  const handed = looks.flatMap((look) => (look.handed === null ? [] : [look.handed]));
  return {
    reading: held.reading as C.FollowReadingId,
    began: held.began,
    settled: held.settled,
    as: held.as,
    because: held.because,
    whole: held.whole,
    asked: new Set(looks.map(({ look }) => look.address)).size,
    brought: new Set(looks.flatMap(({ look }) => (look.document !== null && isServedNew(look) ? [look.address] : [])))
      .size,
    rows: why ?? (counts.length === 0 ? null : sumOf(counts, ["added", "removed", "changed", "undetermined"])),
    handed: handed.length === 0 ? null : sumOf(handed, ["written", "moved", "lines", "leftOut"]),
  };
}

/** Whether a judged look read its address, or why not (`ReadingsTold.failing`); `null` where it says nothing of that, as
 *  an archive's copy, which is none of the source's own word. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export function readOrWhy({ look }: LookHeld): "read" | C.WhyNothingRead | null {
  const { found, route } = look;
  switch (found.found) {
    case "waiting":
      return null;
    case "first":
    case "unchanged":
    case "changed":
      return route === "archive" ? null : "read";
    case "removed":
      return "read";
    case "unreachable":
    case "refused":
      return found.found;
    case "not_followed":
      return "leads_elsewhere";
    case "held_back":
      return "held_by_our_pacing";
    case "not_taken":
      return "not_taken";
    case "not_sent":
      return "stopped_here";
    case "indeterminate":
      switch (found.why) {
        case "shell":
        case "not_rendered":
          return "shell_only";
        case "held_from_use":
          return "held_from_use";
        case "version_removed":
        case "other_address":
          return "read";
        default:
          return "stopped_here";
      }
  }
}

/** The run of readings that read nothing, as it is told, gathered from the newest reading back. */
class Failing {
  #times = 0;
  #heldBack = 0;
  #since: Instant | null = null;
  #heldSince: Instant | null = null;
  #last: C.NothingRead | null = null;
  /** The latest of the other sort than the last: the source's or the file's where that is the team's own. */
  #other: C.NothingRead | null = null;
  over = false;

  take(held: ReadingHeld): void {
    if (this.over || held.settled === null) return;
    const judged = held.looks.filter(({ state }) => state === "judged").map((one) => ({ one, came: readOrWhy(one) }));
    if (judged.some(({ came }) => came === "read")) {
      this.over = true;
      return;
    }
    const why = NOTHING_READ.find((reason) => judged.some(({ came }) => came === reason));
    // One cut before a look of it was judged counts for nothing, and one that an archive alone answered neither ends
    // the run nor says anew why the source failed.
    if (why === undefined) return;
    const leads = judged.find(({ came }) => came === "leads_elsewhere")?.one.look.movedTo ?? null;
    const one: C.NothingRead = { why, leadsTo: why === "leads_elsewhere" ? leads : null };
    if (this.#last === null) this.#last = one;
    else if (OUR_OWN.has(why) !== OUR_OWN.has(this.#last.why)) this.#other ??= one;
    if (OUR_OWN.has(why)) {
      this.#heldBack += 1;
      this.#heldSince = held.taken;
    } else {
      this.#times += 1;
      this.#since = held.taken;
    }
  }
  told(): C.ReadingsTold["failing"] {
    const since = this.#since ?? this.#heldSince;
    if (this.#last === null || since === null) return null;
    return { times: this.#times, since, heldBack: this.#heldBack, ...this.#last, other: this.#other };
  }
}

/** One version as an address served it, however many looks met it before another came: the document and the one served
 *  before it, when it was first met, and, of one that differed from that, how the last look that met it judged it. */
export type VersionRun = {
  readonly address: number;
  readonly document: string;
  readonly before: string | null;
  readonly at: Instant;
  readonly judged: C.FollowJudged | null;
};
/** The versions served to something followed that the call may see, address by address, the first first. */
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
export function versionRuns(state: State, sees: (document: string) => boolean, followed: string): VersionRun[] {
  const runs: VersionRun[] = [];
  for (const row of state.rows(
    sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${followed} AND l.came IN ('first', 'changed') ORDER BY l.address, l.at, l.n`,
  )) {
    const held = lookOf(row);
    const { document, before, found, at } = held.look;
    if (document === null || !isLookSeen(sees, held)) continue;
    const judged = found.found === "changed" ? found.judged : null;
    const [address, last] = [Number(row.address), runs.at(-1)];
    if (last?.address === address && last.document === document) runs[runs.length - 1] = { ...last, judged };
    else runs.push({ address, document, before, at, judged });
  }
  return runs;
}
/** How many versions were served, the policy's own copy counted. */
const versionsOf = (state: State, sees: (document: string) => boolean, one: C.Followed): number =>
  versionRuns(state, sees, one.followed).length + (one.reads.of === "policy" && sees(one.reads.text) ? 1 : 0);

/** What is told of the readings of one thing that the call may see. */
function toldAs(state: State, sees: (document: string) => boolean, one: C.Followed, running: C.FollowRunning) {
  const failing = new Failing();
  let last: ReadingHeld | null = null;
  let reached: Instant | null = null;
  let changed: boolean | null = null;
  for (const held of readingsHeld(state, sees, one.followed)) {
    last ??= held;
    failing.take(held);
    if (held.whole) changed ??= held.looks.some(({ look }) => look.found.found === "changed");
    for (const { look } of held.looks)
      if (foundCounts(look.found, look.route) === "reached" && (reached === null || look.at > reached))
        reached = look.at;
    if (failing.over && changed !== null && reached !== null) break;
  }
  return {
    running,
    last: last === null ? null : readingTold(last),
    lastReached: reached,
    foundChange: changed ?? false,
    versions: versionsOf(state, sees, one),
    progress: one.reads.of === "body" && last !== null ? progressOf(state, one, sees, last) : null,
    failing: failing.told(),
  } satisfies C.ReadingsTold;
}

export const toldOf: typeof C.toldOf = (handle, ctx, followed) => {
  const state = State.of(handle);
  const seen = seenOf(state, ctx, followed);
  const standing = standingOf(state, followed);
  const running = runningAs(state, followed, standing);
  const sees = documentSight(state, ctx);
  return standing.map((one, i) => {
    const turn = running[i];
    return one === null || seen[i] !== true || !turn ? null : toldAs(state, sees, one, turn);
  });
};

// ---- a list, in the order of the turns ----

type Place = { readonly place: string | null; readonly followed: string };

/** Those whose place says a turn that won't come, since a policy is over at once and its row only once that is recorded. */
function restingIn(state: State, of: C.DueAsked["of"]): string {
  const resting: string[] = [];
  for (const rows of placed(state, of)) {
    const ids = rows.map(({ followed }) => followed);
    const running = runningAs(state, ids, standingOf(state, ids));
    resting.push(...ids.filter((_, i) => running[i]?.next === null));
  }
  return JSON.stringify(resting);
}

/** A batch of a list's order: those with a turn to come, by the turn; then those with none, or whose last day has
 *  passed, by their ids, and with them those that `resting` names. */
function batchAfter(state: State, asked: C.DueAsked, after: Place | null, resting: () => string): readonly Place[] {
  const { of } = asked;
  const ends = endsOpen(state, of);
  const among = asked.among === null ? null : JSON.stringify(asked.among);
  const placeIn = (row: Row): Place => ({ place: orNull(row.place), followed: String(row.followed) });
  if (after === null || after.place !== null) {
    const coming = state
      .rows(
        sql`SELECT followed, next AS place FROM ${TURN} WHERE kind = ${of} AND next IS NOT NULL
            AND (until IS NULL OR next < (SELECT value FROM json_each(${ends}) WHERE key = until))
            AND (next, followed) > (${after?.place ?? ""}, ${after?.followed ?? ""})
            AND (${among} IS NULL OR followed IN (SELECT value FROM json_each(${among})))
            ORDER BY next, followed LIMIT ${ASKED_MOST}`,
      )
      .map(placeIn);
    if (coming.length > 0) return coming;
  }
  return state
    .rows(
      sql`SELECT followed, NULL AS place FROM ${TURN} WHERE kind = ${of}
          AND (next IS NULL OR (until IS NOT NULL AND next >= coalesce((SELECT value FROM json_each(${ends}) WHERE key = until), ''))
               OR followed IN (SELECT value FROM json_each(${resting()})))
          AND followed > ${after?.place === null ? after.followed : ""}
          AND (${among} IS NULL OR followed IN (SELECT value FROM json_each(${among})))
          ORDER BY followed LIMIT ${ASKED_MOST}`,
    )
    .map(placeIn);
}

const isAsked = (which: C.DueAsked["which"], told: C.ReadingsTold): boolean =>
  which === "all" ||
  (which === "changed" && told.foundChange) ||
  (which === "due" && told.running.due) ||
  (which === "running" && told.running.runs) ||
  (which === "not_running" && !told.running.runs);

// canon:yw3b6b — A hidden project answers as an id that names nothing
export const dueAmong: typeof C.dueAmong = <T>(
  handle: C.FollowReadings,
  ctx: CallContext,
  asked: C.DueAsked,
  tell: (followed: C.FollowedId, told: C.ReadingsTold) => T | null,
) => {
  const state = State.of(handle);
  const list = `due\n${asked.of}\n${asked.which}`;
  const from = placeAfter(state, list, asked.after);
  if (!from.ok) return from;
  const limit = limitOf(asked.limit, OPERATIONS_PAGE_MAX);
  const paused = pauseNow(state);
  const sees = documentSight(state, ctx);
  const items: T[] = [];
  let last: Place | null = null;
  let after = from.value === null ? null : (JSON.parse(from.value) as Place);
  let known: string | null = null;
  const resting = () => {
    known ??= restingIn(state, asked.of);
    return known;
  };
  for (;;) {
    const batch = batchAfter(state, asked, after, resting);
    const end = batch.at(-1);
    if (end === undefined) return accept({ items, next: null, paused });
    const ids = batch.map(({ followed }) => followed);
    const seen = seenOf(state, ctx, ids);
    const standing = standingOf(state, ids);
    const running = runningAs(state, ids, standing);
    for (const [i, one] of standing.entries()) {
      const [turn, place] = [running[i], batch[i]];
      if (one === null || seen[i] !== true || !turn || place === undefined || kindOf(one.followed) !== asked.of)
        continue;
      // One without a turn to come, whatever its row says still, is told among the last.
      if (turn.next === null && place.place !== null) continue;
      const told = toldAs(state, sees, one, turn);
      if (!isAsked(asked.which, told)) continue;
      const item = tell(one.followed, told);
      if (item === null) continue;
      // The first past the page says that more follows, and is told on the next.
      if (items.length === limit) return accept({ items, next: positionAt(state, list, JSON.stringify(last)), paused });
      items.push(item);
      last = place;
    }
    after = end;
  }
};
