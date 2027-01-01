// Sources' state, which its handle is: what it was given at startup, and its hold on the answers that wait in the inbox.
// It holds nothing read from storage, so nothing outlives a request.
import type { AnswerHold } from "@civicsmith/intake-inbox";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  append,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Sources, SourcesStart } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { accept, must } from "./outcome.ts";
import { BEGUN, PLACE } from "./tables.ts";
import { msOf } from "./values.ts";

export class SourcesState {
  readonly given: SourcesStart;
  #answers: AnswerHold | null = null;

  constructor(start: SourcesStart) {
    this.given = start;
  }

  /** The hold on the kind `answer`, set once, as sources starts. */
  get answers(): AnswerHold {
    if (this.#answers === null) throw new TypeError("sources: the kind answer is not bound yet");
    return this.#answers;
  }
  set answers(hold: AnswerHold) {
    this.#answers = hold;
  }

  static of(value: Sources): SourcesState {
    const given: object = value;
    if (!(given instanceof SourcesState)) throw new TypeError("sources: the handle was not made by startSources");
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

  /** Runs the work as one transaction, attributed to the member whose act it is or to sources itself; a refusal the
   *  work answers undoes it. The first says since when this Civicsmith has held the record. */
  commit<T, C extends string>(actor: Actor | null, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => {
      if (this.place("begun") === null) {
        runIn(tx, sql`INSERT INTO ${BEGUN} (at) VALUES (${this.instant()}) ON CONFLICT (at) DO NOTHING`);
        setPlace(tx, "begun", 1);
      }
      return work(tx);
    });
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.commit(actor, (tx) => accept(work(tx))),
      "a transaction",
    );
  }

  /** A number kept under a name, or `null`. */
  place(name: string): number | null {
    const held = this.row(sql`SELECT value FROM ${PLACE} WHERE name = ${name}`);
    return held === null ? null : Number(held.value);
  }

  /** Has it said since when this Civicsmith has held the record, where nothing of sources was written yet: never at the
   *  start, nor for what was refused, since a copy is put back only where nothing that travels was written. */
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  begin(): void {
    if (this.place("begun") === null) this.write(null, () => undefined);
  }

  /** Whether a team's copy was put back here and nothing says yet since when this Civicsmith has held it. */
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  isMoved(): boolean {
    return this.place("begun") === null && this.row(sql`SELECT at FROM ${BEGUN} LIMIT 1`) !== null;
  }

  /** Which of the Civicsmiths that have held the record held it at an instant, by how many had begun to. */
  heldBy(at: unknown): number {
    return this.rows(sql`SELECT at FROM ${BEGUN}`).filter((begun) => msOf(String(begun.at)) <= msOf(String(at))).length;
  }

  /** Whether this Civicsmith held the record at an instant, and not one from which the team's copy was put back. */
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  hadHere(at: Instant): boolean {
    if (this.isMoved()) return false;
    const begun = Number(this.row(sql`SELECT count(*) AS n FROM ${BEGUN}`)?.n);
    return begun <= 1 || this.heldBy(at) === begun;
  }

  /** Has the alarm set for the work sources now owes. */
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

/** Adds a row to a table that is only added to. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  must(append(tx, table, row), `a row of ${table.name}`);
}

// canon:xvmk0h — A source's records are exempt from purge and never leak
function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`sources: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

export const idOf = <P extends string>(value: unknown): Id<P> => String(value) as Id<P>;
