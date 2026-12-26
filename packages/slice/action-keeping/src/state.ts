// The state, which both holds are: what the composition root gave, and the edge kinds the record registered. It holds
// nothing read from storage, so nothing outlives a request. Here too is who sees an action, and a page's position.
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EdgeKind } from "@civicsmith/kernel-record";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("action-keeping"), "the package's own name as an actor");

/** The kinds of link an action's own bundle carries. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export const EDGES = Object.freeze({
  action_basis:
    "From an action, to what it rests on or advances: a question, a determination, a success or a document.",
  responds_to: "From an action's reply, to what the team sent that it answers.",
  references: "From a finding that no reply came, to what the team sent that stayed unanswered.",
});
export type Edges = Readonly<Record<keyof typeof EDGES, EdgeKind>>;

export class State {
  readonly given: C.ActionKeepingStart;
  /** Set as it starts, before anything is written. */
  edges: Edges | null = null;
  constructor(given: C.ActionKeepingStart) {
    this.given = given;
  }
  /** What a hold holds. The one that writes is another object than the one that reads, so that neither is the other. */
  static of(handle: C.HeldActions | C.HeldActionsWriter | State): State {
    const state = handle instanceof Writing ? handle.state : handle;
    if (!(state instanceof State)) throw new TypeError("action-keeping: the hold was not made by startActionKeeping");
    return state;
  }
  static writing(handle: C.HeldActionsWriter): State {
    if (!((handle as unknown) instanceof Writing)) throw new TypeError("action-keeping: the hold doesn't write");
    return State.of(handle);
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction of this package's own, a rebuild's, which no act makes: every act's is its
   *  caller's, and no read writes. */
  transact<R extends Outcome<unknown, string, object>>(work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** Draws the secret that positions are sealed under, where none is held: as the first action is worked out, in a copy
   *  put back too, so that a page, which may be read in anybody's open transaction, never writes. */
  sealed(tx: Transaction): void {
    if (this.kept("secret") !== null) return;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    keep(tx, "secret", sha256(bytes));
  }
}
/** The hold by which held actions are written. */
export class Writing {
  readonly state: State;
  constructor(state: State) {
    this.state = state;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- who sees an action ----

/** How a call sees an action of the project given (rule: who sees an action): the one judge. One of no project is seen by
 *  whoever is of the team, by the assistant for one of them, and by the scheduler. */
// canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
export function sightInto(state: State, ctx: CallContext, project: Id<string> | null): "sees" | "opened" | null {
  if (project === null)
    return ctx.class === "interface" || ctx.class === "assistant" || ctx.class === "scheduler" ? "sees" : null;
  const let_in = gate(state.given.stances, ctx, project);
  if (!let_in.ok) return null;
  if (let_in.value.reads !== "opened") return "sees";
  return state.given.counselMatter(project) ? null : "opened";
}
/** Whether a call takes part in an action's project, not only sees it; so in one of no project, whoever sees it does. */
export function takesPart(state: State, ctx: CallContext, project: Id<string> | null): boolean {
  if (project === null) return sightInto(state, ctx, null) !== null;
  const let_in = gate(state.given.stances, ctx, project);
  return let_in.ok && let_in.value.reads === "part";
}

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.kept("secret");
  if (secret === null) throw new TypeError("action-keeping: a position of a list that holds nothing");
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
/** The order a position of this list was given for, or `null` for the start. */
export function orderAt(
  state: State,
  list: string,
  position: string | null,
): Outcome<number | null, C.PositionMalformed> {
  if (position === null) return accept(null);
  const secret = state.kept("secret");
  // Where none is held there is no action, and no page gave a position.
  if (secret === null || !/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(secret, position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
/** A page of a list that is held whole already, in its order: from after the thing the position names, up to the limit. */
export function pageOf<T extends { readonly n: number }>(
  state: State,
  list: string,
  all: readonly T[],
  after: string | null,
  limit: number,
): Outcome<{ readonly items: readonly T[]; readonly next: string | null }, C.PositionMalformed> {
  const order = orderAt(state, list, after);
  if (!order.ok) return order;
  const from = order.value === null ? 0 : all.findIndex((one) => one.n === order.value) + 1;
  // What stood at the position is gone, as after a purge: nothing tells where it stood.
  if (order.value !== null && from === 0) return refuse("position_malformed");
  const items = all.slice(from, from + limit);
  const last = items.at(-1);
  return accept({
    items,
    next: last !== undefined && from + limit < all.length ? positionAt(state, list, last.n) : null,
  });
}
