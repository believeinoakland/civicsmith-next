// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request. Here too are how an act writes its rows, and a page's position.
import { localDay } from "@civicsmith/found-civil-time";
import type { NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { ActionActId, PositionMalformed } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import type { Did } from "./states.ts";
import { DEED, KEPT, WORDS, WROTE } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("litigation-holds"), "the package's own name as an actor");

export class State {
  readonly given: C.LitigationHoldsStart;
  /** What tells the action a bundle of another package is for, by its name. */
  readonly bundleActions = new Map<string, C.BundleActionSource>();
  /** Whether anything was read yet: startup is then over, and no slot is filled any more. */
  hasBegun = false;
  constructor(given: C.LitigationHoldsStart) {
    this.given = given;
  }
  static of(handle: C.LitigationHolds | State): State {
    if (!(handle instanceof State)) throw new TypeError("litigation-holds: the handle was not made at the start");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The day it is where the team is, or in the first place to have it, where its profiles state no zone: a day is then
   *  refused as lying ahead only where it does so everywhere. */
  today(): string {
    const zone = this.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
    const day = localDay(
      instantAt(this.given.clock.now(), "second"),
      typeof zone?.value === "string" ? zone.value : "Etc/GMT-14",
    );
    if (typeof day !== "string") throw new TypeError(`litigation-holds: today can't be told (${day.refused})`);
    return day;
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    this.hasBegun = true;
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = sha256(this.drawn(32));
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  drawn(count: number): Uint8Array {
    const bytes = new Uint8Array(count);
    this.given.randomness.fill(bytes);
    return bytes;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** Adds a row to a table that is only added to. */
export const add = (tx: Transaction, table: Parameters<typeof append>[1], row: Row): void =>
  void must(append(tx, table, row), "a row");

// ---- one act ----

export type Slot = "why" | "note" | "account";
export type Wrote = { readonly words: string; readonly drafted: DraftMark | null };
type Of = {
  readonly on_day?: string;
  readonly document?: string | null;
  readonly kind?: string | null;
  readonly question?: string;
};

/** Writes one act on a thing, with the words it wrote, each in its slot. Its id names this package, so that no act of
 *  another's takes it for one of its own, and tells nothing else. */
export function deed(
  state: State,
  tx: Transaction,
  by: Actor,
  thing: string,
  did: Did,
  of: Of = {},
  wrote: Partial<Readonly<Record<Slot, Wrote>>> = {},
): ActionActId {
  const drawn = [...state.drawn(16)].map((one) => one.toString(16).padStart(2, "0")).join("");
  const act = `litigation-holds.${drawn}`;
  const { on_day = null, document = null, kind = null, question = null } = of;
  add(tx, DEED, { act, thing, did, by_actor: by, at: state.instant(), on_day, document, kind, question });
  for (const [slot, { words, drafted }] of Object.entries(wrote) as [Slot, Wrote][]) {
    add(tx, WROTE, { act, slot, thing, drafted: drafted === null ? null : JSON.stringify(drafted) });
    add(tx, WORDS, { act, slot, thing, words });
  }
  return act as ActionActId;
}

// ---- who may make a member's act ----

/** Why a call may not make a member's act that asks for no capability: ops admit the class, and the package judges that
 *  there is a session, and nobody is away. */
// canon:6yerxn — A member takes every act that commits the team
export const sessionRefused = (ctx: CallContext): NotASession | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
/** The order a position of this list was given for, or `null` for the start. */
export function orderAt(
  state: State,
  list: string,
  position: string | null,
): Outcome<number | null, PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
