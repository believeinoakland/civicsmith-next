// Find's state, which its handle is: what it was given at startup, what other packages declared to it, and the slots
// they fill. It holds nothing read from storage but its own secret, so nothing else outlives a request.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  joinTransaction,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Finding, FindStart, FocusReader, MarksReader, TeamText } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must, refuse } from "./outcome.ts";
import { SECRET } from "./tables.ts";
import { at, LOOK_CHARS, textOrNull } from "./values.ts";

export interface Slots {
  focus: FocusReader | null;
  marks: MarksReader | null;
}

export class FindState {
  readonly given: FindStart;
  readonly slots: Slots = { focus: null, marks: null };
  /** The team texts declared, by type. */
  readonly texts = new Map<string, TeamText>();
  /** Set by the first search, after which nothing more is declared. */
  isServing = false;
  /** The most text one page of "find in this" reads, in characters; a case sets it lower, since no file a case can bring
   *  in holds as much. */
  findChars = LOOK_CHARS;
  #secret: string | null = null;

  constructor(start: FindStart) {
    this.given = start;
  }

  static of(value: Finding): FindState {
    const given: object = value;
    if (!(given instanceof FindState)) throw new TypeError("find: the handle was not made by startFind");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return at(this.now());
  }

  /** The zone the team's jurisdiction keeps, or `null` where it states none. */
  zone(): string | null {
    const zone = this.given.jurisdiction().view.time_zone as { readonly value?: unknown } | null | undefined;
    return typeof zone?.value === "string" ? zone.value : null;
  }

  /** An id no one can guess, under a word that says what it is of. */
  // canon:dcw5xt — An id carries no count and is never issued again
  drawn(word: string): string {
    const filled = new Uint8Array(16);
    this.given.randomness.fill(filled);
    return `${word}-${[...filled].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work that refuses nothing as one transaction, attributed to the member whose act it is or to find itself. */
  write<T>(ctx: CallContext | null, work: (tx: Transaction) => T): T {
    return must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, (tx) => ({
        ok: true as const,
        value: work(tx),
      })),
      "a transaction",
    );
  }

  /** The open transaction of another package, through which find writes its own tables. */
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Has the alarm set for the work find now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** The secret positions and picks are written under, which startup has drawn. */
  secret(): string {
    this.#secret ??= this.#heldSecret();
    if (this.#secret === null) throw new TypeError("find: its secret was not drawn");
    return this.#secret;
  }

  /** Draws the secret where the store holds none, as at the first start and in a copy put back. */
  drawSecret(): void {
    if (this.#heldSecret() !== null) return;
    const secret = this.drawn("s");
    this.write(null, (tx) => runIn(tx, sql`INSERT INTO ${SECRET} (one, secret) VALUES (1, ${secret})`));
    this.#secret = secret;
  }

  #heldSecret(): string | null {
    return textOrNull(this.row(sql`SELECT secret FROM ${SECRET} WHERE one = 1`)?.secret);
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`find: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Fills a slot, or refuses where it is filled. */
export function fill<K extends keyof Slots, C extends string>(
  finding: Finding,
  slot: K,
  value: NonNullable<Slots[K]>,
  taken: C,
): Outcome<true, C> {
  const { slots } = FindState.of(finding);
  if (slots[slot] !== null) return refuse(taken) as Outcome<true, C>;
  slots[slot] = value;
  return { ok: true, value: true };
}
