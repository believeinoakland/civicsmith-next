// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
//
// **What goes through states, and the one table of each.** A follow and a policy's watch: `MOVES` below, which is the
// table at `FollowState` of the contract as data, and `moved`, which alone changes a state, writes the history and tells
// `slice/follow-readings`. A proposal: open, a row of `open_proposal`; taken up or set aside, or
// both, a row of `decided_proposal`
// in its place; expunged, neither, a tombstone standing for it. Which table holds it is its state, and no column says it
// again. Nothing else here has any.
//
// **Which one place answers each fact.**
//
// | Fact | Answered by |
// |---|---|
// | what is followed under an id, how, for whom, until when, and who is behind it | its row, by `keptOf` |
// | how it stands now, a last day passed or a policy over told at once | `standsNow` |
// | whether a policy's watch has anything to read, and why not | `policyRests` of `policies.ts` |
// | whether a call may see it | `sees` |
// | whether the caller takes part in the project it is for | `joins` |
// | when it is read, whether it is or why not, and what came | `slice/follow-readings`, never here |
// | the version a member's change starts from | the record (`recordOf` of `bundle.ts`) |
// | which policies the team holds, as the feed of norms told | the rows of `policy_held` |
// | whether somebody the call may see relies on it, and whether the caller is asked about it | `reliedOn` and `askedOf`, by the slot |
// | whether a subject may be followed | `judgeSubject` of `subjects.ts`, for an act and for a proposal |
// | what today is for a last day | `today` |
// | whether a proposal is open, and whether a call may see it | `proposalSeen` of `proposals.ts` |
// | what of an AI's words in one a call is told, whose they are, and what is left without them | `free-words.ts` |
// | what a reading's finding is told as, and to whom | `toldBy` of `tellings.ts` |

import { localDay } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome, parseId, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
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
import {
  type FollowedHold,
  type FollowedId,
  type FollowMove,
  type FollowSettings,
  type FollowSubject,
  followMoved,
  type PolicyFollowed,
} from "@civicsmith/slice-follow-readings";
import type { WatchEnd } from "@civicsmith/slice-operations";
import type { Behind, TakenUp } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { FOLLOW_ID, POLICY_WATCH_ID, PRODUCED_BY } from "./declare.ts";
import { policyRests, policySeen } from "./policies.ts";
import { ENTRY, FOLLOWED, KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("following"), "the package's own name as an actor");

export class State {
  readonly given: C.FollowingStart;
  /** The hold by which `slice/follow-readings` is told of each move, once its slot is filled. */
  readings: FollowedHold | null = null;
  reliers: C.FollowReliers | null = null;
  constructor(given: C.FollowingStart) {
    this.given = given;
  }
  static of(handle: C.Following | State): State {
    if (!(handle instanceof State)) throw new TypeError("following: the handle was not made by startFollowing");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** This package's part of a transaction that another opened. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first use, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  zone(): string {
    return this.given.zone() ?? "UTC";
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- what is followed ----

type Common = {
  readonly state: C.FollowState;
  readonly settings: FollowSettings;
  readonly until: WatchEnd | null;
  readonly member: Actor;
  readonly since: Instant;
};
export type KeptFollow = Common & {
  readonly kind: "follow";
  readonly id: Id<"FOLLOW">;
  readonly key: string;
  readonly reads: FollowSubject;
  readonly project: Id<string> | null;
  readonly taken: TakenUp | null;
};
export type KeptPolicy = Common & {
  readonly kind: "policy";
  readonly id: Id<"PWATCH">;
  readonly reads: PolicyFollowed;
};
export type Kept = KeptFollow | KeptPolicy;

const parsed = <T>(value: unknown): T | null => (value === null ? null : (JSON.parse(String(value)) as T));
const keptIn = (row: Row): Kept => {
  const common = {
    state: String(row.state) as C.FollowState,
    settings: JSON.parse(String(row.settings)) as FollowSettings,
    until: parsed<WatchEnd>(row.until),
    member: String(row.member) as Actor,
    since: String(row.since) as Instant,
  };
  return row.kind === "policy"
    ? {
        ...common,
        kind: "policy",
        id: String(row.id) as Id<"PWATCH">,
        reads: JSON.parse(String(row.reads)) as PolicyFollowed,
      }
    : {
        ...common,
        kind: "follow",
        id: String(row.id) as Id<"FOLLOW">,
        key: String(row.subject_key),
        reads: JSON.parse(String(row.reads)) as FollowSubject,
        project: row.project === null ? null : (String(row.project) as Id<string>),
        taken: parsed<TakenUp>(row.taken),
      };
};

/** What stands under each id, in the order asked; `null` for one that names nothing here. It applies no sight. */
export function keptOf(state: State, ids: readonly string[]): readonly (Kept | null)[] {
  if (ids.length === 0) return [];
  const held = new Map(
    state
      .rows(sql`SELECT * FROM ${FOLLOWED} WHERE id IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`)
      .map((row) => [String(row.id), keptIn(row)]),
  );
  return ids.map((id) => held.get(id) ?? null);
}
export const keptRows = (state: State, statement: Statement): readonly Kept[] => state.rows(statement).map(keptIn);

/** Whether an id from outside is written as one of the two kinds kept here. */
export const isOurs = (asked: string): boolean => parseId(FOLLOW_ID, asked).ok || parseId(POLICY_WATCH_ID, asked).ok;
/** The only way to one thing followed for a call: one it may not see is not there for it. */
export function seenBy(state: State, ctx: CallContext, asked: string): Kept | null {
  if (!isOurs(asked)) return null;
  const [kept = null] = keptOf(state, [asked]);
  return kept !== null && sees(state, ctx, kept) ? kept : null;
}
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export const sees = (state: State, ctx: CallContext, kept: Kept): boolean =>
  kept.kind === "policy"
    ? policySeen(state, ctx, kept.reads.policy)
    : heldAndVisible(state.given.record, ctx, kept.id).ok;

export function today(state: State): string {
  const day = localDay(instantAt(state.given.clock.now(), "second"), state.zone());
  if (typeof day !== "string") throw new TypeError(`following: the team's zone was refused (${day.refused})`);
  return day;
}
/** Whether its last day has passed: it is read on that day still, and not after it. */
// canon:7mrdfh — A follow may carry an end date, after which it ends by itself
export const isPast = (state: State, until: WatchEnd | null): boolean => until !== null && until.day < today(state);
/** How it stands now, whether or not the upkeep has recorded an end yet. */
export function standsNow(state: State, kept: Kept): C.FollowState {
  if (kept.state !== "standing") return kept.state;
  if (kept.kind === "policy") return policyRests(state, kept.reads) === null ? "standing" : "over";
  return isPast(state, kept.until) ? "ended" : "standing";
}

// ---- the one table of what moves it ----

type Move = {
  readonly from: readonly (C.FollowState | "none")[];
  /** Where it stands then; `null` where it stands as it did. */
  readonly to: C.FollowState | null;
  readonly entered: C.FollowEntry["did"];
};
/** The table at `FollowState`. A row's name is what `slice/follow-readings` is told (`FollowMove`). */
export const MOVES: Readonly<Record<FollowMove, Move>> = Object.freeze({
  made: { from: ["none"], to: "standing", entered: "made" },
  stopped: { from: ["standing"], to: "stopped", entered: "stopped" },
  ended: { from: ["standing"], to: "ended", entered: "ended" },
  set_going: { from: ["stopped", "ended", "over"], to: "standing", entered: "set_going" },
  changed: { from: ["standing", "stopped", "ended"], to: null, entered: "changed" },
  end_set: { from: ["standing"], to: null, entered: "end_set" },
  taken_over: { from: ["standing"], to: null, entered: "taken_over" },
  over: { from: ["standing"], to: "over", entered: "ended" },
});

type SaidOf<E> = E extends { readonly did: string } ? Omit<E, "at" | "by" | "did" | "reason"> : never;
/** What an entry says beyond who did what and when; a reason stands apart (`REASON`). */
export type Said = SaidOf<C.FollowEntry>;

/** Writes one line of a history, and answers its number. */
export function enter(
  state: State,
  tx: Transaction,
  followed: Id<string>,
  did: C.FollowEntry["did"],
  by: Actor | null,
  said: Said,
): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${ENTRY} (followed, at, by_actor, did, said) VALUES (${followed}, ${state.instant()}, ${by}, ${did}, ${JSON.stringify(said)}) RETURNING n`,
  );
  return Number(row?.n);
}

/** Moves one thing followed by the table: its state, the line in its history, and what `slice/follow-readings` is told,
 *  once all of it is written. Whatever else the row says from then on its caller has written before, in the same
 *  transaction. A move that the table doesn't have throws: whoever calls has judged how it stands, and refused. */
export function moved(
  state: State,
  tx: Transaction,
  followed: FollowedId,
  move: FollowMove,
  by: Actor | null,
  said: Said,
): number {
  const { from, to, entered } = MOVES[move];
  const [row] = runIn(tx, sql`SELECT state FROM ${FOLLOWED} WHERE id = ${followed}`);
  const stood = row === undefined ? null : (String(row.state) as C.FollowState);
  // One newly made is written as it stands, so it has its row by now and no line of history yet.
  const isNew = runIn(tx, sql`SELECT 1 FROM ${ENTRY} WHERE followed = ${followed} LIMIT 1`).length === 0;
  if (stood === null || !from.includes(isNew ? "none" : stood))
    throw new TypeError(`following: nothing that is ${isNew ? "none" : stood} is ${move}`);
  if (to !== null) runIn(tx, sql`UPDATE ${FOLLOWED} SET state = ${to} WHERE id = ${followed}`);
  const line = enter(state, tx, followed, entered, by, said);
  if (state.readings === null) throw new TypeError("following: nothing is told of a move before the slot is filled");
  followMoved(state.readings, tx, followed, move);
  return line;
}

// ---- who may do what ----

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Whether the caller takes part in a project; of none everybody does. An act asks for this, never for the sight. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function joins(state: State, ctx: CallContext, project: Id<string> | null): boolean {
  if (project === null) return true;
  const position = state.given.position(ctx, project);
  return position === "joined" || position === "owner";
}
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

export const behindOf = (state: State, kept: Kept): Behind => {
  const { member, since } = kept;
  return { member, since, active: state.given.activeMember(member) };
};

// ---- who relies on it ----

/** Asks the slot, whose failure answers as `FollowReliers` says of each question. */
function asks(state: State, which: keyof C.FollowReliers, ctx: CallContext, ids: readonly FollowedId[]): boolean[] {
  if (state.reliers === null) return ids.map(() => false);
  try {
    const answers = state.reliers[which](ctx, ids);
    return ids.map((_, i) => answers[i] === true);
  } catch {
    return ids.map(() => which === "relied");
  }
}
// canon:mwn6jz — A watch another open plan or project relies on is shown but not offered for stopping
export const reliedOn = (state: State, ctx: CallContext, ids: readonly FollowedId[]) => asks(state, "relied", ctx, ids);
export const askedOf = (state: State, ctx: CallContext, ids: readonly FollowedId[]) => asks(state, "asked", ctx, ids);

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number | string): bigint =>
  BigInt(typeof n === "string" ? `0x${n}` : n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 14)}`);
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(14, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, "position_malformed"> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{30}$/.test(position)) return refuse("position_malformed");
  const n = Number(crossed(state.secret(), position.slice(0, 16), position.slice(16)));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
