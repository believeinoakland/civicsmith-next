// Acquisition's state, which its handle is: what it was given at startup and the slots other packages fill. It holds
// nothing read from storage, so nothing outlives a request.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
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
import type {
  Acquiring,
  AcquisitionStart,
  NothingReads,
  PurposeWordsReader,
  ReadingListener,
  RegisterFiles,
  TextIndex,
  Transcriber,
  WorkOrder,
} from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must, refuse } from "./outcome.ts";
import { MARK } from "./tables.ts";
import { at } from "./values.ts";

export interface Slots {
  index: TextIndex | null;
  listener: ReadingListener | null;
  transcriber: Transcriber | null;
  purposeWords: PurposeWordsReader | null;
  order: WorkOrder | null;
  registers: RegisterFiles | null;
}

export class AcquisitionState {
  readonly given: AcquisitionStart;
  readonly slots: Slots = {
    index: null,
    listener: null,
    transcriber: null,
    purposeWords: null,
    order: null,
    registers: null,
  };

  constructor(start: AcquisitionStart) {
    this.given = start;
  }

  static of(value: Acquiring): AcquisitionState {
    const given: object = value;
    if (!(given instanceof AcquisitionState))
      throw new TypeError("acquisition: the handle was not made by startAcquisition");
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

  /** Runs work that refuses nothing as one transaction, attributed to the member whose act it is or to acquisition. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => ({
        ok: true as const,
        value: work(tx),
      })),
      "a transaction",
    );
  }

  /** Has the alarm set for the work acquisition now owes. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** Why nothing of any document is read here, or `null` where it is. */
  nothingReads(): NothingReads | null {
    if (this.slots.index === null) return "text_index_absent";
    return this.slots.listener === null ? "reading_listener_absent" : null;
  }

  /** Whether a document is a kept file of a public register, which is never read here. */
  // canon:s6ssw6 — A captured register is held as hashed tables, read only on request, and kept out of members' reads unless asked
  isRegister(document: string): boolean {
    return this.slots.registers?.(document as Id<string>) === true;
  }

  /** The index and the listener. They are there wherever a reading is: nothing lands without both. */
  following(): { readonly index: TextIndex; readonly listener: ReadingListener } {
    const { index, listener } = this.slots;
    if (index === null || listener === null) throw new Error("a reading with no index or no listener to follow it");
    return { index, listener };
  }

  /** A number kept under a name, or `null` where none is. */
  mark(name: string): number | null {
    const kept = this.row(sql`SELECT value FROM ${MARK} WHERE name = ${name}`)?.value;
    return kept === undefined ? null : Number(kept);
  }
}

/** The name the place reached in the feed of what came into use, or went out of it, is kept under. */
export const USES = "uses";

/** Keeps a number under a name. */
export function setMark(tx: Transaction, name: string, value: number): void {
  runIn(tx, sql`INSERT OR REPLACE INTO ${MARK} (name, value) VALUES (${name}, ${value})`);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`acquisition: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Fills a slot, or refuses where it is filled. */
export function fill<K extends keyof Slots, C extends string>(
  acquiring: Acquiring,
  slot: K,
  value: NonNullable<Slots[K]>,
  taken: C,
): Outcome<true, C> {
  const { slots } = AcquisitionState.of(acquiring);
  if (slots[slot] !== null) return refuse(taken) as Outcome<true, C>;
  slots[slot] = value;
  return { ok: true, value: true };
}

/** The year an id is drawn in, which an opaque one does not show. */
export const yearOf = (state: AcquisitionState): number => new Date(state.now()).getUTCFullYear();
