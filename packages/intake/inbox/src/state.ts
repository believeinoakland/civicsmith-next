// The inbox's state, which its handle is: what it was given at startup, the kinds of item other packages bound, and who
// says who may see a source's answer.
// It holds nothing read from storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { AnswerGiven, Inbox, InboxKindSpec, InboxStart } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { accept, must } from "./outcome.ts";
import { PLACE } from "./tables.ts";

/** Whether a call may see a source's answer, by whose it is and what it is about. */
export type AnswerSeen = (ctx: CallContext, of: Pick<AnswerGiven, "source" | "to">) => boolean;

export class InboxState {
  readonly given: InboxStart;
  /** What senders' secrets are digested under, and what tells that key from any other and nothing of it. */
  readonly key: Uint8Array;
  readonly keyMark: string;
  /** `null` until `bindAnswers`. */
  answerSeen: AnswerSeen | null = null;
  readonly kinds = new Map<string, InboxKindSpec>();

  constructor(start: InboxStart, key: Uint8Array, keyMark: string) {
    this.given = start;
    this.key = key;
    this.keyMark = keyMark;
  }

  static of(value: Inbox): InboxState {
    const given: object = value;
    if (!(given instanceof InboxState)) throw new TypeError("inbox: the handle was not made by startInbox");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** Bytes no one can guess. */
  bytes(count: number): Uint8Array {
    const filled = new Uint8Array(count);
    this.given.randomness.fill(filled);
    return filled;
  }

  /** A mark no one can guess, which tells nothing of how many there are. */
  // canon:dcw5xt — An id carries no count and is never issued again
  drawn(): string {
    return [...this.bytes(16)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the member whose act it is or to the inbox itself; a refusal the
   *  work answers undoes it. */
  commit<T, C extends string>(actor: Actor | null, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work);
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.commit(actor, (tx) => accept(work(tx))),
      "a transaction",
    );
  }

  /** A caller's open transaction, as one through which the inbox writes its own tables in the same commit. */
  joined(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }

  /** A number kept under a name, or `null`. */
  place(name: string): number | null {
    const held = this.row(sql`SELECT value FROM ${PLACE} WHERE name = ${name}`);
    return held === null ? null : Number(held.value);
  }

  /** Has the alarm set for the work the inbox now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }
}

/** Keeps a number under a name. */
export const setPlace = (tx: Transaction, name: string, value: number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PLACE} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

// canon:xvmk0h — A source's records are exempt from purge and never leak
function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`inbox: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

export const idOf = <P extends string>(value: unknown): Id<P> => String(value) as Id<P>;
