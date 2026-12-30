// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request. Which one place answers each fact is in `CLAUDE.md`.
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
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
import type { PositionMalformed } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("escalation"), "the package's own name as an actor");

export class State {
  readonly given: C.EscalationStart;
  /** The call it answers now, `null` for none, by which what that call worked out is found again (`once.ts`). */
  readonly within: CallContext | null;
  constructor(given: C.EscalationStart, within: CallContext | null = null) {
    this.given = given;
    this.within = within;
  }
  /** The same, while it answers a call. */
  during(within: CallContext): State {
    return new State(this.given, within);
  }
  static of(handle: C.Escalations | State): State {
    if (!(handle instanceof State)) throw new TypeError("escalation: not a handle of startEscalation");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers, those the open transaction wrote among them; a statement the store refuses is a defect. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. It awaits nothing. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }

  /** An opaque name for something made here: 32 characters drawn at random. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, 32);
  }
  /** The secret of this copy, drawn where it has none: at first use, and once a copy was put back, since it never
   *  leaves. Whatever asks it within a transaction asked it before. */
  secret(): string {
    const row = this.row(sql`SELECT value FROM ${KEPT} WHERE name = 'secret'`);
    if (row !== null) return String(row.value);
    const made = `${this.drawn()}${this.drawn()}`;
    this.transact(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES ('secret', ${made})`);
      return accept(true);
    });
    return made;
  }
  /** A digest that nobody without the secret can make again, or learn anything of what is under it by trying. */
  sealed(...parts: readonly string[]): string {
    return sha256(JSON.stringify([this.secret(), ...parts]));
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
// canon:m3nb22 — A count is a disclosure
const crossed = (state: State, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${state.sealed("place", mark).slice(0, 12)}`));
function positionAt(state: State, list: string, n: number): string {
  const mark = state.sealed("mark", list, String(n)).slice(0, 16);
  return `${mark}${crossed(state, mark, n).toString(16).padStart(12, "0")}`;
}
function orderAfter(state: State, list: string, position: string | null): Outcome<number, PositionMalformed> {
  if (position === null) return accept(Number.MAX_SAFE_INTEGER);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state, position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
const BATCH = 200;
/** A page of a list, newest first, filled past what the call may not see, so that its length tells nothing of that.
 *  `batch` answers the rows under an order, and `show` one as the call has it, or `null`. */
export function pageOf<T>(
  state: State,
  list: string,
  { after, limit }: { readonly after: string | null; readonly limit: number },
  batch: (under: number, most: number) => readonly Row[],
  show: (row: Row) => T | null,
): Outcome<C.EscalationPage<T>, PositionMalformed> {
  const from = orderAfter(state, list, after);
  if (!from.ok) return from;
  const items: T[] = [];
  let last = from.value;
  for (let under = from.value; ; ) {
    const rows = batch(under, BATCH);
    for (const row of rows) {
      const one = show(row);
      under = Number(row.n);
      if (one === null) continue;
      if (items.length === limit) return accept({ items, next: positionAt(state, list, last) });
      items.push(one);
      last = under;
    }
    if (rows.length < BATCH) return accept({ items, next: null });
  }
}
