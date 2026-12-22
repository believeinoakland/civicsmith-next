// File safety's state, which its handle is: what it was given at startup, the slot another package fills, and the work
// that outlasted its wait. It holds nothing read from storage, so nothing outlives a request.
import type { FileScanner } from "@civicsmith/fleet-file-scanner";
import { type Instant, type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { FileSafety, FileSafetyStart, WaitingFileReader } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { timer } from "./platform.ts";
import { COUNT, DERIVED, MARK } from "./tables.ts";
import { at, HOUR } from "./values.ts";

/** What this package counts of itself, by the names a log tool is sent it under. */
export type OwnFigure =
  | "files_scanned"
  | "files_found"
  | "holds_placed"
  | "holds_released"
  | "deeper_checks"
  | "sandbox_submissions"
  | "safe_views"
  | "safe_copies"
  | "reputation_listed";

/** What came of waiting for a piece of work: its value, or that it goes on. */
export type Waited<T> = { readonly late: false; readonly value: T } | { readonly late: true };

export class SafetyState {
  readonly given: FileSafetyStart;
  readonly slots: { waiting: WaitingFileReader | null } = { waiting: null };
  /** The work that outlasted its wait, by what it is on. It is kept so that it isn't lost, and is joined by whoever
   *  asks for the same meanwhile; should the object end, its claim in storage expires and it is done again. */
  readonly #going = new Map<string, Promise<unknown>>();

  constructor(start: FileSafetyStart) {
    this.given = start;
  }

  static of(value: FileSafety): SafetyState {
    const given: object = value;
    if (!(given instanceof SafetyState)) throw new TypeError("file safety: the handle was not made by startFileSafety");
    return given;
  }

  get scanner(): FileScanner {
    return this.given.scanner;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return at(this.now());
  }

  /** An id no one can guess, under a word that says what it is of. */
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

  /** Runs work that refuses nothing as one transaction, attributed to the member whose act it is or to file safety. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => ({
        ok: true as const,
        value: work(tx),
      })),
      "a transaction",
    );
  }

  /** Has the alarm set for the work file safety now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** Waits for a piece of work so long and no longer; one still going on under the same name is joined, not begun
   *  again. What work leaves owing when it ends after its wait is owed by no act or firing, so its end arms the alarm.
   *  Work that fails after its wait is dropped: its claim expires, and the next run takes it up. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async within<T>(name: string, milliseconds: number, work: () => Promise<T>): Promise<Waited<T>> {
    let going = this.#going.get(name) as Promise<T> | undefined;
    if (going === undefined) {
      going = work().finally(() => this.#going.delete(name));
      this.#going.set(name, going);
    }
    const wait = timer(milliseconds);
    const settled = going.then((value): Waited<T> => ({ late: false, value }));
    try {
      const waited = await Promise.race([settled, wait.ended.then((): Waited<T> => ({ late: true }))]);
      if (waited.late) settled.then(() => this.arm()).catch(() => undefined);
      return waited;
    } finally {
      wait.stop();
      settled.catch(() => undefined);
    }
  }

  /** Whether work of that name is going on now. */
  isGoing(name: string): boolean {
    return this.#going.has(name);
  }

  /** A number kept under a name, or `null` where none is. */
  mark(name: string): number | null {
    const kept = this.row(sql`SELECT value FROM ${MARK} WHERE name = ${name}`)?.value;
    return kept === undefined ? null : Number(kept);
  }
}

/** Keeps a number under a name. */
export function setMark(tx: Transaction, name: string, value: number): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${MARK} (name, value) VALUES (${name}, ${value})`);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** How long an hour's figures are kept for a log tool that could not be reached. */
export const FIGURES_KEPT_MS = 48 * HOUR;

/** Adds to a figure of the present hour, and drops those of hours no log tool is sent any longer. */
// canon:a13q0z — Security figures forwarded to a team's log tool are counts only, and an unread figure is sent as absent
export function count(state: SafetyState, tx: Transaction, kind: OwnFigure, by = 1): void {
  const hour = Math.floor(state.now() / HOUR) * HOUR;
  runIn(
    tx,
    sql`INSERT INTO ${COUNT} (hour, kind, figure) VALUES (${hour}, ${kind}, ${by}) ON CONFLICT (hour, kind) DO UPDATE SET figure = figure + ${by}`,
  );
  runIn(tx, sql`DELETE FROM ${COUNT} WHERE hour < ${hour - FIGURES_KEPT_MS}`);
}

/** Says, before a derived file is put, that it is: so that one nothing comes to name is found and removed. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function putting(state: SafetyState, digest: Sha256Hex): void {
  const from = state.now() + HOUR;
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${DERIVED} (digest, loose_from) VALUES (${digest}, ${from}) ON CONFLICT (digest) DO UPDATE SET loose_from = ${from}`,
    ),
  );
}

export const digestOf = (value: unknown): Sha256Hex => must(parseSha256(value), "a digest file safety keeps");

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`file safety: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
