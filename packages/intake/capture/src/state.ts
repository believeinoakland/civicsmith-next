// The state, which the handle is: what the composition root gave, what the start registered, and the slots filled
// after it. It holds nothing read from storage, so nothing outlives a request. Beside it stand the helpers every
// section uses: transactions, numbers, positions of a page, claims, and the arming of the alarm.
import { armAttestations, type SignIn } from "@civicsmith/intake-fetch";
import { type Id, type Instant, instantAt, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome, OffendingItems, Op, WouldRefuse } from "@civicsmith/kernel-ops";
import type { EdgeKind, MechanicalOperation } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  acquireClaim,
  type Claim,
  joinTransaction,
  type Row,
  read,
  releaseClaim,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { insert, remove, rowOf, runIn } from "./rows.ts";
import { Slots } from "./slots.ts";
import {
  ACT,
  type ActDetails,
  type ActKind,
  type ActRow,
  CHANGED,
  KEPT,
  LAST_NUMBER,
  type Numbered,
} from "./tables.ts";
import { accept, limitOf, must, refuse } from "./values.ts";

/** What the start registers with the record, and every write of an edge or of the system's own names. */
export type Registered = {
  readonly corroborates: EdgeKind;
  readonly files: MechanicalOperation;
  readonly links: MechanicalOperation;
};

export class State {
  readonly given: C.CaptureStart;
  readonly slots = new Slots();
  private made: Registered | null = null;
  constructor(given: C.CaptureStart) {
    this.given = given;
  }
  static of(handle: C.Capturing | State): State {
    if (!(handle instanceof State)) throw new TypeError("capture: the handle was not made by startCapture");
    return handle;
  }
  /** The edge kind and the mechanical operations, which the start sets once, before any call. */
  get registered(): Registered {
    if (this.made === null) throw new TypeError("capture: it is not started");
    return this.made;
  }
  register(made: Registered): void {
    this.made = made;
  }

  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }
  /** The instant so many milliseconds from now. */
  later(milliseconds: number): Instant {
    return instantAt(this.now() + milliseconds, "millisecond");
  }
  year(): number {
    return new Date(this.now()).getUTCFullYear();
  }
  /** A new random word, for an id that names a row and is no credential. */
  word(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, 32);
  }

  /** Rows a read answers; a statement the store refuses is a defect here. Inside a transaction it reads what that wrote. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller, or to the package itself where no call makes it. A
   *  refusal the work returns undoes it. The work awaits nothing, and is never inside another transaction. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** Another package's open transaction, joined with this package's own handle: what an item given a `tx` does first. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }

  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions and marks are sealed under, drawn where none is held: at its first use, and in a copy put
   *  back. `open` is the transaction the caller is in, where it is in one. */
  secret(open: Transaction | null = null): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = `${this.word()}${this.word()}`;
    if (open === null) this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    else keep(open, "secret", made);
    return made;
  }
  /** A mark of a value, by which another is known to be the same. It is sealed, so that nobody who holds the mark alone,
   *  as in an export, can try a guess at the value on it. */
  sealed(tx: Transaction, value: unknown): Sha256Hex {
    return sha256(`${this.secret(tx)}\nsealed\n${JSON.stringify(value)}`);
  }
}

export { runIn };
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  insert(tx, KEPT, { name, value: String(value) }, "replace");

/** Runs the work over a set in batches a statement may bind, and answers all it answered. */
export function inBatches<T, R>(all: readonly T[], work: (batch: readonly T[]) => readonly R[]): readonly R[] {
  const found: R[] = [];
  for (let at = 0; at < all.length; at += BOUND_MOST) found.push(...work(all.slice(at, at + BOUND_MOST)));
  return found;
}
const BOUND_MOST = 90;

// ---- numbers and feeds ----

/** The next number of a table that numbers its rows. Its counter is made by the first row that needs it. */
export function nextNumber<N extends number = number>(tx: Transaction, name: Numbered): N {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${LAST_NUMBER} (name, n) VALUES (${name}, 1) ON CONFLICT (name) DO UPDATE SET n = n + 1 RETURNING n`,
  );
  if (row === undefined) throw new TypeError("capture: no number was given");
  return Number(row.n) as N;
}
/** Says that something of a document changed by no write to its bundle, for `factsChanged`. */
export function changed(tx: Transaction, _state: State, document: C.InformationId): void {
  remove(tx, CHANGED, { document });
  insert(tx, CHANGED, { document, position: nextNumber(tx, "changed") });
}

/** Writes one act of a member's on a document, at `at` where another row of the same act carries its instant. */
export function writeAct<K extends ActKind>(
  tx: Transaction,
  state: State,
  one: {
    readonly document: C.InformationId;
    readonly act: K;
    readonly by: Actor | null;
    readonly reason: string | null;
    readonly detail: ActDetails[K];
    readonly at?: Instant;
  },
): void {
  const { by, at = state.instant(), ...rest } = one;
  insert(tx, ACT, { n: nextNumber(tx, "act"), ...rest, by_actor: by, at });
}
/** The latest act of any of these kinds on a document, or `null`. */
export function latestAct<K extends ActKind>(
  state: State,
  document: string,
  ...kinds: readonly [K, ...K[]]
): (ActRow & { readonly act: K; readonly detail: ActDetails[K] }) | null {
  const found = kinds.flatMap((kind) =>
    state
      .rows(sql`SELECT * FROM ${ACT} WHERE document = ${document} AND act = ${kind} ORDER BY n DESC LIMIT 1`)
      .map((row) => rowOf(ACT, row)),
  );
  const latest = found.reduce<ActRow | null>((last, one) => (last === null || one.n > last.n ? one : last), null);
  return latest as (ActRow & { readonly act: K; readonly detail: ActDetails[K] }) | null;
}

// ---- pages ----

/** An opaque position: a number of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
/** The number a position was made of, `null` for the start. One this list did not give is refused. */
// canon:m3nb22 — A count is a disclosure
function orderAfter(state: State, list: string, position: string | null): Outcome<number | null, C.PositionMalformed> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}

const BATCH = 100;
/** A page of a list, filled past what the call may not see until it is full or nothing is left, so that neither its
 *  length nor its `next` tells of that. `read` gives at most `most` rows after the one numbered `after` (`null` for the
 *  start), in the list's order, whatever that is: where it is not the number's, it looks that row up first. `see`
 *  answers what the call is shown of a row, or `null`. A list that is one of several of its kind says in its name which. */
export function page<R, T>(
  state: State,
  list: string,
  position: string | null,
  limit: number,
  read: (after: number | null, most: number) => readonly R[],
  see: (row: R) => T | null,
  numberOf: (row: R) => number,
): Outcome<C.CapturePage<T>, C.PositionMalformed> {
  const from = orderAfter(state, list, position);
  if (!from.ok) return from;
  const most = limitOf(limit);
  const items: T[] = [];
  let after = from.value;
  let last: number | null = null;
  for (;;) {
    const rows = read(after, BATCH);
    for (const row of rows) {
      after = numberOf(row);
      const shown = see(row);
      if (shown === null) continue;
      if (items.length === most) return accept({ items, next: last === null ? null : positionAt(state, list, last) });
      items.push(shown);
      last = after;
    }
    if (rows.length < BATCH) return accept({ items, next: null });
  }
}

// ---- the alarm and claims ----

/** Arms the alarm for what an act made due: capture's own work, and what is owed to the attestations. After the commit,
 *  never inside a transaction. */
export async function armAll(state: State): Promise<void> {
  await arm(state.given.scheduler);
  await armAttestations(state.given.fetching);
}

/** Takes a claim on a piece of work, by an id and never by words, or `null` while another has it. It is never renewed,
 *  so its term is longer than the work can last. Its `mark` goes on the row, and is looked for before each write. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
export function claim(state: State, key: string, term: number, by: Actor = ITSELF): Claim | null {
  const taken = acquireClaim(state.given.store, key, by, term);
  if (taken.ok) return taken.value;
  return taken.code === "claim_held" ? null : must(taken, "a claim");
}
export const release = (state: State, held: Claim): void => void releaseClaim(state.given.store, held);

// ---- the form of an op's work ----

/** What an op does, its arguments parsed. It calls its own standing first, and again inside its transaction. */
export type Run<O> = (
  state: State,
  ctx: CallContext,
  args: ArgsOf<O>,
) => Promise<Outcome<AnswerOf<O>, CodesOf<O>, OffendingItems>>;
/** What an op refuses for the caller and its one target alone, in the order the op would, with what an act that answers
 *  each of a set by itself would refuse of that one. It writes nothing. */
export type Standing<O> = (
  state: State,
  ctx: CallContext,
  target: Id<string>,
) => readonly WouldRefuse<CodesOf<O> | ItemCodesOf<O>>[];
type ItemCodesOf<O> = AnswerOf<O> extends readonly ItemOutcome<infer _T, infer C>[] ? C : never;
export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
export type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
export type CodesOf<O> = O extends Op<infer _A, infer _T, infer C, infer _N> ? C : never;

/** How a call works a request that is signed in: a member's or a run's sign-in, in no row and no answer. */
export type SignInGiven = SignIn | null;
/** A refusal's items, where they are documents the caller named or may see. */
export type Named = { readonly items?: readonly C.InformationId[] };
