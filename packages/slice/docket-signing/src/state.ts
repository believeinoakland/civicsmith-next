// The state, which the handle is: what the composition root gave, and what startup filled. It holds nothing read from
// storage, so nothing outlives a request.
import { heldDocuments } from "@civicsmith/intake-capture";
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { bundleHistory, purgedBundle } from "@civicsmith/kernel-record";
import { parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  append,
  type ExpungeGround,
  type HoldAnswer,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { DOCKET_TEXT_MAX, type PositionMalformed } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT, UNDER_HOLD } from "./tables.ts";
import { accept, lineOf, must, refuse } from "./values.ts";

/** When its consumers run: after those of the packages whose feeds they read. */
export const PHASE = must(parsePhase(8), "the phase");
/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("docket-signing"), "the package's own name as an actor");

export class State {
  readonly given: C.DocketSigningStart;
  late: C.LateDisclosures | null = null;
  constructor(given: C.DocketSigningStart) {
    this.given = given;
  }
  static of(handle: C.DocketSigning | State): State {
    if (!(handle instanceof State))
      throw new TypeError("docket signing: the handle was not made by startDocketSigning");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  year(): number {
    return new Date(this.given.clock.now()).getUTCFullYear();
  }
  /** Rows a read answers, inside an open transaction too; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** Writes in the open transaction of another package of the scope. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** 64 hexadecimal digits drawn at random, for what is named by nothing it holds. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = this.drawn();
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }

  /** A text a member wrote, as it is kept: without the space around it; or `null` where it is `TextMalformed`. A name
   *  stands on one line. */
  words(value: string, bound: keyof typeof DOCKET_TEXT_MAX): string | null {
    const line = lineOf(value, DOCKET_TEXT_MAX[bound]);
    return line === null || (bound === "name" && /[\n\r\u2028\u2029]/u.test(line)) ? null : line;
  }
}

/** The work of an op: its arguments have been through its parser. */
export type Run<O> =
  O extends Op<infer A, infer T, infer K, infer _N>
    ? (state: State, ctx: CallContext, args: A) => Promise<Outcome<T, K, OffendingItems>>
    : never;

/** Runs a statement on a table whose rows may change. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only added to. The same row given again changes nothing. */
export const addTo = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), `a row of ${table.name}`);
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** A column as text, `null` for none. */
export const maybe = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));

/** What `signingExpungedUnderHold` names. */
export type Gone = ReturnType<typeof C.signingExpungedUnderHold>["expunged"][number]["what"];
/** Keeps that something was expunged, or deleted from the published record, while a hold stood or couldn't be told. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function underHoldIn(
  state: State,
  tx: Transaction,
  what: Gone,
  ground: ExpungeGround["ground"],
  by: Actor,
  hold: HoldAnswer,
): void {
  if (hold.stands === false) return;
  addTo(tx, UNDER_HOLD, {
    what: JSON.stringify(what),
    ground,
    by_actor: by,
    at: state.instant(),
    hold: hold.stands === null ? "unknown" : "in_place",
  });
}

// ---- who may do what ----

export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
export const owns = (state: State, member: Actor, project: Id<string>): boolean =>
  state.given.owners(project)?.owners.includes(member) === true;
/** Why a call may not make an act any member who holds contribute may. */
export function actRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
export const sees = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  heldDocuments(state.given.capturing, ctx, [document])[0] !== null;
/** Whether the call may see a document, or could as it last was, where it was expunged since. */
export function saw(state: State, ctx: CallContext, document: Id<string>): boolean {
  if (sees(state, ctx, document)) return true;
  const { record } = state.given;
  if (purgedBundle(record, document)) return false;
  const history = bundleHistory(record, ctx, document, 0, 1);
  return history.ok && (history.value.deletion !== null || history.value.expunged.length > 0);
}
/** Why a call may not make an act, or a read, that is an owner's of the project alone. */
export function ownerRefused(
  state: State,
  ctx: CallContext,
  project: Id<string>,
): "not_a_session" | "not_an_owner" | null {
  if (!isSession(ctx)) return "not_a_session";
  return owns(state, ctx.caller, project) ? null : "not_an_owner";
}

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const mark = sha256(`${state.secret()}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(state.secret(), mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, PositionMalformed> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
