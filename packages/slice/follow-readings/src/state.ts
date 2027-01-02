// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request. Here too is what every part asks of the slot: what stands under an id, and
// whether a call sees it.

import type { Jurisdiction } from "@civicsmith/found-readers-civic";
import { documentFacts } from "@civicsmith/intake-capture";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf } from "@civicsmith/kernel-ops";
import { heldAndVisible, purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import {
  type Actor,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { fetchingPause, type PauseNow, type PositionMalformed } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, atOf, must, pieces, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("follow-readings"), "the package's own name as an actor");

/** The most that the slot is asked of at a time (`FollowedSource`). */
export const ASKED_MOST = 200;

export class State {
  readonly given: C.FollowReadingsStart;
  /** What `slice/following` filled the slot with. */
  source: C.FollowedSource | null = null;
  /** What the package that brings registers in offers, and the one that keeps objectives and aspirations. */
  interests: C.InterestSource | null = null;
  order: C.FollowOrder | null = null;
  constructor(given: C.FollowReadingsStart) {
    this.given = given;
  }
  static of(handle: C.FollowReadings | State): State {
    if (!(handle instanceof State))
      throw new TypeError("follow-readings: the handle was not made by startFollowReadings");
    return handle;
  }

  now(): Instant {
    return atOf(this.given.clock.now());
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(actor: Actor | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work) as R;
  }
  /** The transaction of a package above, joined, so that what is written here lands with it. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  /** An opaque text of so many bytes, drawn. */
  drawn(bytes: number): string {
    const made = new Uint8Array(bytes);
    this.given.randomness.fill(made);
    return Array.from(made, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  /** The secret positions are sealed under, drawn where none is held: as the first position is given, and in a copy put
   *  back. */
  secret(): string {
    const [held] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = 'secret'`);
    if (held !== undefined) return String(held.value);
    const made = this.drawn(32);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- when what waits is looked at again ----

/** The name in `kept` of when what waits is looked at again whatever the feeds say. */
const AGAIN = "again";
/** Has what waits looked at again from an instant, or at once: once for each look that begins to wait, since what it
 *  waits for may have come by then. What is written is counted, so that whoever ends it sees that another came. */
export function lookAgain(tx: Transaction, from: Instant | null): void {
  const [row] = runIn(tx, sql`SELECT value FROM ${KEPT} WHERE name = ${AGAIN}`);
  keep(tx, AGAIN, `${Number.parseInt(String(row?.value ?? "0"), 10) + 1} ${from ?? ""}`);
}
/** What is written of it, with when it is due, at once where that is `null`; or `null` for nothing. */
export function againDue(state: State): { readonly written: string; readonly from: Instant | null } | null {
  const [row] = state.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${AGAIN}`);
  if (row === undefined) return null;
  const written = String(row.value);
  const from = written.slice(written.indexOf(" ") + 1);
  return { written, from: from === "" ? null : (from as Instant) };
}
/** Ends that, unless another look has begun to wait since it was read. */
export const againDone = (tx: Transaction, written: string): void =>
  void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${AGAIN} AND value = ${written}`);

// ---- what is followed, as the slot answers it ----

/** What kind of thing an id names here, by its prefix alone; `null` for one that is neither, as a stated interest's. */
export const kindOf = (id: string): C.DueAsked["of"] | null =>
  id.startsWith("FOLLOW-") ? "follows" : id.startsWith("PWATCH-") ? "policies" : null;

/** Asks the slot in pieces. What throws of several is asked one by one, so that each other is still answered, and it
 *  alone counts as not held. */
function askEach<T>(ids: readonly string[], none: T, ask: (some: readonly Id<string>[]) => readonly T[]): readonly T[] {
  return pieces(ids as readonly Id<string>[], ASKED_MOST).flatMap((some) => {
    try {
      return ask(some);
    } catch {
      return some.map((one) => {
        try {
          return ask([one])[0] ?? none;
        } catch {
          return none;
        }
      });
    }
  });
}
/** What stands under each id. For a write, `standingIn` is asked, which lets what the slot throws through. */
export const standingOf = (state: State, ids: readonly string[]): readonly (C.Followed | null)[] =>
  askEach<C.Followed | null>(ids, null, (some) => state.source?.standing(some) ?? some.map(() => null));
export const standingIn = (state: State, id: C.FollowedId): C.Followed | null =>
  state.source?.standing([id])[0] ?? null;
/** Whether the call sees each: the one place that says so. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const seenOf = (state: State, ctx: CallContext, ids: readonly string[]): readonly boolean[] =>
  askEach<boolean>(ids, false, (some) => state.source?.seen(ctx, some) ?? some.map(() => false)).map(
    (seen) => seen === true,
  );
/** The one thing followed under an id from outside that the call may see, or `null`. */
export function followedSeen(state: State, ctx: CallContext, id: string): C.Followed | null {
  if (kindOf(id) === null || seenOf(state, ctx, [id])[0] !== true) return null;
  return standingOf(state, [id])[0] ?? null;
}

/** Whether a thing followed is the whole team's: a follow of no project, or the watch of a policy that everybody sees. */
// canon:m3nb22 — A count is a disclosure
export const isTeamWide = (one: C.Followed): boolean => one.project === null && one.seenBy === null;

/** Whether something followed is seen by somebody who sees none of the projects named. */
export function isSeenOutside({ project, seenBy }: C.Followed, projects: readonly string[]): boolean {
  const seers = seenBy ?? (project === null ? null : [project]);
  return seers === null || seers.some((one) => !projects.includes(one));
}

/** The active profiles, as the readers of civic records are given them. What profiles disagree on isn't in the view. */
export const jurisdictionOf = (state: State): Jurisdiction => ({ view: state.given.view(), conflicts: [] });

export function pauseNow(state: State): PauseNow {
  const pause = fetchingPause(state.given.acts);
  return pause.ok ? pause.value : "pause_unread";
}

// ---- which documents a call sees ----

/** Tells of each document whether the call sees it, asked once for one answer. A document expunged since counts as seen
 *  by whoever could see it then, by the projects it was limited to, one of which the caller has joined. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function documentSight(state: State, ctx: CallContext): (document: string) => boolean {
  const { record, capturing } = state.given;
  const told = new Map<string, boolean>();
  const judge = (document: Id<string>): boolean => {
    if (heldAndVisible(record, ctx, document).ok) return true;
    if (documentFacts(capturing, [document])[0] !== null || purgedBundle(record, document)) return false;
    const limitedTo = wholeRestriction(record, document);
    const joined = joinedOf(ctx.sight);
    const { keptAway = [] } = ctx.sight;
    if (limitedTo === null) return ctx.class !== "stranger";
    if (joined === "all") return true;
    return limitedTo.some((one) => joined.includes(one)) && !limitedTo.some((one) => keptAway.includes(one));
  };
  return (document) => {
    const held = told.get(document);
    if (held !== undefined) return held;
    const seen = judge(document as Id<string>);
    told.set(document, seen);
    return seen;
  };
}

// ---- positions of a page ----

/** A place is of ids and instants alone, whose every character is one byte. */
const hexOf = (words: string): string =>
  Array.from(words, (letter) => letter.charCodeAt(0).toString(16).padStart(2, "0")).join("");
const wordsOf = (hex: string): string =>
  (hex.match(/../g) ?? []).map((pair) => String.fromCharCode(Number.parseInt(pair, 16))).join("");

/** An opaque position: the place of the last thing told, sealed for its list. It holds only what was told with that
 *  thing, so whoever opens it learns nothing. */
export function positionAt(state: State, list: string, place: string): string {
  return `${sha256(`${state.secret()}\n${list}\n${place}`).slice(0, 24)}${hexOf(place)}`;
}
export function placeAfter(
  state: State,
  list: string,
  position: string | null,
): Outcome<string | null, PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{24}([0-9a-f]{2})+$/.test(position)) return refuse("position_malformed");
  const place = wordsOf(position.slice(24));
  return positionAt(state, list, place) === position ? accept(place) : refuse("position_malformed");
}
