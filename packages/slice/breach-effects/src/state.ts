// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request. Which state each thing goes through, and which one place answers each fact, is in `CLAUDE.md`.
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { parseActor, type Row, read, run, type Statement, type Transaction, transact } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("breach-effects"), "the package's own name as an actor");

export class State {
  readonly given: C.BreachEffectsStart;
  /** The call it answers now, `null` for none, by which what the evidence shows is found again. */
  readonly within: CallContext | null;
  constructor(given: C.BreachEffectsStart, within: CallContext | null = null) {
    this.given = given;
    this.within = within;
  }
  /** The same, while it answers a call. */
  during(within: CallContext): State {
    return new State(this.given, within);
  }
  static of(handle: C.BreachEffects | State): State {
    if (!(handle instanceof State)) throw new TypeError("breach-effects: not a handle of startBreachEffects");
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
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
