// The state, which the handle is: what the composition root gave. What it found is kept until the code that asks waits for
// anything (`Found`), so nothing read from storage outlives a request.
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
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("norm-answers"), "the package's own name as an actor");

/** What was worked out where no call is named, or under the scheduler's class, for which `kernel/ops` keeps nothing: found
 *  again while whoever asks goes on without waiting, as a page or a round of a case asks of the same norm again and again,
 *  and until anything is written. */
class Found {
  #kept = new Map<string, unknown>();
  #at: number | null = null;
  now(at: number): Map<string, unknown> {
    if (at !== this.#at) this.#kept = new Map();
    // It goes once the code that asks waits: another request may come between, and something not in the store may change.
    if (this.#at === null)
      void Promise.resolve().then(() => {
        this.#kept = new Map();
        this.#at = null;
      });
    this.#at = at;
    return this.#kept;
  }
}

export class State {
  readonly given: C.NormAnswersStart;
  /** Which documents may be drawn on besides, `null` for no such bound (`counts.ts`). */
  readonly mayGo: ((document: Id<string>) => boolean) | null;
  /** The call it answers now, `null` for none, by which what was worked out is found again (`once.ts`). */
  readonly within: CallContext | null;
  /** What was found where it answers no call, `null` for one that does (`once.ts`). */
  readonly found: Map<string, unknown> | null;
  /** Whether the act is taken for one whose day no document gives. */
  readonly isUndated: boolean;
  readonly #apart: Found;
  private constructor(
    given: C.NormAnswersStart,
    mayGo: State["mayGo"],
    within: CallContext | null,
    apart: Found,
    found: State["found"] = null,
    isUndated = false,
  ) {
    this.given = given;
    this.mayGo = mayGo;
    this.within = within;
    this.found = found;
    this.#apart = apart;
    this.isUndated = isUndated;
  }
  /** The same, by which no document gives the day of the act. */
  undated(): State {
    return new State(this.given, this.mayGo, this.within, this.#apart, null, true);
  }
  static begin(given: C.NormAnswersStart): State {
    return new State(given, null, null, new Found());
  }
  /** The same, while it answers a call. */
  during(within: CallContext | null): State {
    return new State(this.given, this.mayGo, within, this.#apart);
  }
  /** The same, by which only the documents that may go count: what a statement outside the team is worked out by.
   *  What is kept for a call is what is so for both, and never which may go. */
  narrowed(mayGo: (document: Id<string>) => boolean): State {
    return new State(this.given, mayGo, this.within, this.#apart);
  }
  /** The same for a working that answers no call, or that of the scheduler's class (`Found`). */
  apart(): State {
    return new State(this.given, this.mayGo, null, this.#apart, this.#apart.now(this.given.writes()), this.isUndated);
  }
  static of(handle: C.NormAnswers | State): State {
    if (!(handle instanceof State)) throw new TypeError("norm-answers: not a handle of startNormAnswers");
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

  kept(name: string): string | null {
    const row = this.row(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === null ? null : String(row.value);
  }
  /** An opaque name for something made here: 32 characters drawn at random. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, 32);
  }
  /** Draws the secret of this copy where it has none: at the start, and once a copy was put back, since it never leaves.
   *  It takes a transaction of its own. */
  makeSecret(): void {
    if (this.kept("secret") !== null) return;
    const made = `${this.drawn()}${this.drawn()}`;
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
  }
  /** A digest that nobody without the secret can make again, or learn anything of what is under it by trying. */
  sealed(...parts: readonly string[]): string {
    const secret = this.kept("secret");
    if (secret === null) throw new TypeError("norm-answers: no secret was drawn");
    return sha256([secret, ...parts].join("\n"));
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
