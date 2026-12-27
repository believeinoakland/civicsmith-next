// The state, which the handle is: what the composition root gave. What it reads of other packages it holds for one
// moment (`once`), so nothing outlives a request. Here too is who may do what, and a page's position. How each thing stands and which place answers
// each fact is told in `CLAUDE.md`; the tables of the states are `stands.ts`'s.
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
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
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse, textOfUtf8, utf8 } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("filings"), "the package's own name as an actor");

export class State {
  readonly given: C.FilingsStart;
  constructor(given: C.FilingsStart) {
    this.given = given;
  }
  static of(handle: C.Filings | State): State {
    if (!((handle as unknown) instanceof State))
      throw new TypeError("filings: the handle was not made by startFilings");
    // Whoever asks may have written since something was last read.
    (handle as State).moved();
    return handle as State;
  }

  private moment = new Map<CallContext | null, Map<string, unknown>>();
  /** What was read is read anew. */
  moved(): void {
    this.moment = new Map();
  }
  /** What another package answers to a call, or to nobody (`null`), asked once in a moment: until anything is waited
   *  for, a transaction begins or ends, or another package asks or writes. An action is asked for by each part of a page,
   *  and with it everything it rests on. */
  once<T>(ctx: CallContext | null, name: string, read: () => T): T {
    if (this.moment.size === 0) void Promise.resolve().then(() => this.moved());
    const held = this.moment.get(ctx) ?? new Map<string, unknown>();
    this.moment.set(ctx, held);
    if (!held.has(name)) held.set(name, read());
    return held.get(name) as T;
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
    this.moved();
    try {
      return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
    } finally {
      this.moved();
    }
  }
  /** An opaque name that no other drawing gives. */
  drawn(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret behind `TextSeen` and a page's positions, drawn where none is held: at the first use, and in a copy put
   *  back. Asked before a transaction is open. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = sha256(`${this.drawn()}${this.drawn()}`);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only added to; a key given twice is a defect here. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void => {
  if (must(append(tx, table, row), `a row of ${table.name}`) !== "appended")
    throw new TypeError(`filings: a row of ${table.name} was held already`);
};
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- who may act ----

/** Why a call is no member's act: ops admit the class, and the package judges the session and the capability. An act on
 *  a text asks the sight of it between the two (`actOn`), so that a hidden one is told of by neither. */
export const sessionRefused = (ctx: CallContext): "not_a_session" | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
/** Why a member may not make an act on a template, which asks contribute alone. */
export const templateActRefused = (state: State, ctx: CallContext) =>
  sessionRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
// canon:m3nb22 — A count is a disclosure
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
): Outcome<number, "position_malformed"> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}

/** The position after a place of the library, whose parts it holds under the secret, so that a page goes on from it
 *  whether or not what stood there still does, and nobody reads there what it was. */
const covered = (state: State, mark: string, bytes: Uint8Array): Uint8Array =>
  bytes.map((byte, at) => {
    const key = sha256(`${state.secret()}\nlibrary\n${mark}\n${Math.floor(at / 32)}`);
    return byte ^ Number.parseInt(key.slice((at % 32) * 2, (at % 32) * 2 + 2), 16);
  });
const markOf = (state: State, said: string): string => sha256(`${state.secret()}\nlibrary\n${said}`).slice(0, 16);
export function positionOf(state: State, place: readonly string[]): string {
  const said = JSON.stringify(place);
  const mark = markOf(state, said);
  return `${mark}${[...covered(state, mark, utf8(said))].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}
export function placeAfter(
  state: State,
  position: string | null,
): Outcome<readonly string[] | null, "position_malformed"> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{16}([0-9a-f]{2})+$/.test(position)) return refuse("position_malformed");
  const mark = position.slice(0, 16);
  const bytes = Uint8Array.from(position.slice(16).match(/../g) ?? [], (one) => Number.parseInt(one, 16));
  const said = textOfUtf8(covered(state, mark, bytes));
  return markOf(state, said) === mark ? accept(JSON.parse(said) as readonly string[]) : refuse("position_malformed");
}

export type AnyId = Id<string>;
