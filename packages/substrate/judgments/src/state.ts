// Judgments' state, which its handle is: what it was given at startup and its hold on the core. It holds nothing read
// from storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type KeepsNotes, passageStands } from "@civicsmith/kernel-passages";
import { originalsOf, type RecordHold, readBundle, type VersionKey } from "@civicsmith/kernel-record";
import { type Row, read, run, type Statement, type Transaction, transact } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { LayerHold } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { EXPUNGED, PRODUCED_BY } from "./declare.ts";

export class JudgmentsState {
  readonly given: C.JudgmentsStart;
  /** The core's hold, set once the layer has registered. */
  hold: LayerHold | null = null;
  /** Judgments' hold on the record, set once it follows what is expunged. */
  record: RecordHold | null = null;

  constructor(given: C.JudgmentsStart) {
    this.given = given;
  }

  static of(value: unknown): JudgmentsState {
    if (!(value instanceof JudgmentsState)) throw new TypeError("judgments: the handle was not made by startJudgments");
    return value;
  }

  /** The core's hold; a call before the layer registered is a defect. */
  layer(): LayerHold {
    if (this.hold === null) throw new TypeError("judgments: no hold on the core");
    return this.hold;
  }

  /** The instant now, by the clock given. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  now(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }

  /** When something read now of a document, if of any, is held as made: the present, or just after the present file of that took
   *  its place where the clock hasn't moved since, so that it is never taken for read in the one before. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  readAt(document: string | null): Instant {
    const since = document === null ? [] : originalsOf(this.#recordHeld(), document as Id<string>).gone;
    return instantAt(Math.max(this.given.clock.now(), ...since.map(({ at }) => Date.parse(at) + 1)), "millisecond");
  }

  /** The rows a read statement answers; a refusal of judgments' own statement is a defect. */
  rows(statement: Parameters<typeof read>[1]): readonly Row[] {
    const out = read(this.given.store, statement);
    if (!out.ok) throw new TypeError(`judgments: a read was refused (${out.code})`);
    return out.value;
  }

  /** Runs the work as one transaction in judgments' scope, attributed to the caller. */
  inTransaction<T, Codes extends string>(
    ctx: CallContext,
    work: (tx: Transaction) => Outcome<T, Codes>,
  ): Outcome<T, Codes> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
  }

  /** Whether the call may see the document a passage lies in. */
  sees(ctx: CallContext, document: string): boolean {
    return this.given.documents(ctx, document as Parameters<C.JudgmentsStart["documents"]>[1]);
  }

  /** The hold on the record; a call before judgments follows what is expunged is a defect. */
  #recordHeld(): RecordHold {
    if (this.record === null) throw new TypeError("judgments: no hold on the record");
    return this.record;
  }

  /** What judgments keeps and reads its notes of what went by. */
  keepsNotes(): KeepsNotes {
    return { store: this.given.store, record: this.#recordHeld(), tables: EXPUNGED };
  }

  /** Whether a passage kept at that instant was read in the file its document has now. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  stands(passage: CitedPassage, at: Instant): boolean {
    return passageStands(this.#recordHeld(), passage as Parameters<typeof passageStands>[1], at);
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: Id<string>): VersionKey | null {
    const read = readBundle(this.#recordHeld(), ctx, document);
    return read.ok ? read.value.version : null;
  }
}

/** The rows a statement run in a transaction answers; a refusal of judgments' own statement is a defect. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  const out = run(tx, statement);
  if (!out.ok) throw new TypeError(`judgments: a statement was refused (${out.code})`);
  return out.value;
}

/** The place in which a facet's version was written, one added again since included (`src/expunged.ts`). */
export const placeOf = (row: Row): number => Number(row.place ?? row.write_order);

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;
