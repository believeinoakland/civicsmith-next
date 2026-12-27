// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing outlives a
// request.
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

export class State {
  readonly given: C.NormAnswersStart;
  /** Which documents may be drawn on besides, `null` for no such bound (`counts.ts`). */
  readonly mayGo: ((document: Id<string>) => boolean) | null;
  /** The call it answers now, `null` for none, by which what was worked out is found again (`once.ts`). */
  readonly within: CallContext | null;
  /** What one working found, where it answers no call, `null` for nothing kept (`once.ts`). */
  readonly found: Map<string, unknown> | null;
  private constructor(
    given: C.NormAnswersStart,
    mayGo: State["mayGo"],
    within: CallContext | null,
    found: State["found"] = null,
  ) {
    this.given = given;
    this.mayGo = mayGo;
    this.within = within;
    this.found = found;
  }
  static begin(given: C.NormAnswersStart): State {
    return new State(given, null, null);
  }
  /** The same, while it answers a call. */
  during(within: CallContext | null): State {
    return new State(this.given, this.mayGo, within);
  }
  /** The same, by which only the documents that may go count: what a statement outside the team is worked out by.
   *  What is kept for a call is what is so for both, and never which may go. */
  narrowed(mayGo: (document: Id<string>) => boolean): State {
    return new State(this.given, mayGo, this.within);
  }
  /** The same for one working that answers no call, or that of the scheduler's class, for which nothing is kept: what it
   *  finds is found again until it ends, since it writes nothing. */
  apart(): State {
    return new State(this.given, this.mayGo, null, new Map());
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
