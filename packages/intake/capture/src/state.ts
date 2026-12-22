// Capture's state, which its handle is: what it was given at startup and the slots other packages fill. It holds
// nothing read from storage, so nothing outlives a request.
import type { BrowserFault } from "@civicsmith/intake-fetch";
import { type Id, type Instant, instantAt, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { EdgeKind, MechanicalOperation, UseReader } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  append,
  type PackageName,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  CaptureStart,
  Capturing,
  ContestedReader,
  DocumentForgetter,
  NamedRequestReaders,
  PaidReader,
  RestingReader,
  RunReader,
  WatchedReader,
} from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { CHANGED } from "./tables.ts";

/** What capture registered with the record at startup: the edge a member's match writes, and the mechanical operations
 *  that file a capture and link two held documents. */
export type Registered = {
  readonly corroborates: EdgeKind;
  readonly filed: MechanicalOperation;
  readonly linked: MechanicalOperation;
};

export class CaptureState {
  readonly given: CaptureStart;
  readonly forgetters = new Map<PackageName, DocumentForgetter>();
  readonly resting = new Map<PackageName, RestingReader>();
  readonly slots: {
    registered: Registered | null;
    named: NamedRequestReaders | null;
    runs: RunReader | null;
    watched: WatchedReader | null;
    contested: ContestedReader | null;
    use: UseReader | null;
    paid: PaidReader | null;
  } = { registered: null, named: null, runs: null, watched: null, contested: null, use: null, paid: null };

  constructor(start: CaptureStart) {
    this.given = start;
  }

  static of(value: Capturing): CaptureState {
    const given: object = value;
    if (!(given instanceof CaptureState)) throw new TypeError("capture: the handle was not made by startCapture");
    return given;
  }

  get registered(): Registered {
    const { registered } = this.slots;
    if (registered === null) throw new TypeError("capture: used before it was started");
    return registered;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** A mark no one can guess, in hexadecimal. */
  drawn(bytes = 16): string {
    const filled = new Uint8Array(bytes);
    this.given.randomness.fill(filled);
    return [...filled].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the member whose act it is or to capture itself; a refusal the
   *  work answers undoes it. */
  commit<T, C extends string>(actor: Actor | null, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work);
  }

  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.commit(actor, (tx) => ({ ok: true as const, value: work(tx) })),
      "a transaction",
    );
  }

  /** Has the alarm set for the work capture now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Adds a row to a table that is only added to. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  must(append(tx, table, row), `a row of ${table.name}`);
}

/** The number of the next row of a document in a table that numbers them. */
export function nextTurn(tx: Transaction, table: TableDeclaration, document: string): number {
  const [last] = runIn(tx, sql`SELECT max(turn) AS turn FROM ${table} WHERE document = ${document}`);
  return Number(last?.turn ?? 0) + 1;
}

/** Tells the packages above that a document has changed in what a search tells of it, by no write to its bundle, or in who
 *  may see it. */
export function noteChanged(tx: Transaction, document: string): void {
  runIn(tx, sql`DELETE FROM ${CHANGED} WHERE document = ${document}`);
  runIn(tx, sql`INSERT INTO ${CHANGED} (document) VALUES (${document})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`capture: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** A digest over what is told, by which a later act shows what its author saw. */
export const digestOver = (value: JsonValue): string => sha256(JSON.stringify(value));

export const idOf = <P extends string>(value: unknown): Id<P> => String(value) as Id<P>;

/** How long a request waits for a browser that may be back in a moment, and for one that somebody must set up first. */
const BROWSER_AGAIN = 5 * 60_000;
const BROWSER_SET_UP = 60 * 60_000;

/** When a request that found no browser asks again: soon, unless somebody must set the browser up first, or it stopped
 *  at this very work more than once. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export const browserAgain = (state: CaptureState, fault: BrowserFault, stops: number): number =>
  state.now() +
  (fault === "absent" || fault === "not_installed" || fault === "other_build" || stops > 1
    ? BROWSER_SET_UP
    : BROWSER_AGAIN);
