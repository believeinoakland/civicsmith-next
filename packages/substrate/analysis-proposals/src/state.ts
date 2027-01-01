// This package's state, which its handle is: the store handle, the holds and handles it is given, the clock, and the slot
// the composition root fills at startup. It holds nothing read from storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { passageStands } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  heldAndVisible,
  originalsGone,
  purgedBundle,
  type RecordHold,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Analysis } from "@civicsmith/substrate-analysis";
import type { CaptureReader, Datasets } from "@civicsmith/substrate-datasets";
import type { AnalysisProposalsStart, SuggestionsReader } from "../contract.ts";
import { PRODUCED_BY } from "./name.ts";
import { EXPUNGED } from "./tables.ts";

export class ProposalsState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly datasets: Datasets;
  readonly analysis: Analysis;
  readonly #jurisdiction: () => Jurisdiction;
  readonly captures: CaptureReader;
  readonly #clock: Clock;
  /** Whether a call was served: from then on the slot is closed. */
  served = false;
  suggestions: SuggestionsReader | null = null;

  constructor(given: AnalysisProposalsStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.datasets = given.datasets;
    this.analysis = given.analysis;
    this.#jurisdiction = given.jurisdiction;
    this.captures = given.captures;
    this.#clock = given.clock;
  }

  static of(value: unknown): ProposalsState {
    if (!(value instanceof ProposalsState))
      throw new TypeError("analysis-proposals: the handle was not made by startAnalysisProposals");
    return value;
  }

  /** Marks that a call was served, closing the slot. */
  serve(): ProposalsState {
    this.served = true;
    return this;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** Whether the record holds the id (a document's bundle, or a row) and the call may see it. */
  sees(ctx: CallContext, id: string): boolean {
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** Whether what was read of the passage at that instant still stands, whoever may see it: not once it was taken out,
   *  nor from the commit in which its document was deleted, or in which the file it was read in gave way. A document
   *  that was only purged is hidden by sight alone. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  stands(passage: { readonly document: string; readonly extent?: unknown }, at: Instant): boolean {
    return (
      passageStands(this.record, passage as Parameters<typeof passageStands>[1], at) &&
      !this.#isGone(passage.document as Id<string>)
    );
  }

  /** Whether what was read at that instant somewhere in the document still stands, as `stands` says. */
  standsIn(document: string, at: Instant): boolean {
    return this.stands({ document, extent: { kind: "document", ref: "the whole document" } }, at);
  }

  /** Whether the document was deleted, purged since or not. */
  #isGone(document: Id<string>): boolean {
    if (bundleHeld(this.record, document)) return false;
    return (
      !purgedBundle(this.record, document) ||
      wholeExpunging(this.record, document) !== null ||
      this.rows(sql`SELECT document FROM ${EXPUNGED.gone} WHERE document = ${document}`).length > 0
    );
  }

  /** When a file of one of the documents gave way, each time from the instant given on, as milliseconds. */
  gaveWay(documents: readonly string[], since: number): readonly number[] {
    return [...new Set(documents)]
      .flatMap((document) => originalsGone(this.record, document as Id<string>).map(({ at }) => Date.parse(at)))
      .filter((at) => at >= since);
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** The present, for what is made of the documents as they stand now: later than the last time a file of one gave way,
   *  since what is made up to that instant counts as read in it (`readBefore`). */
  nowOf(documents: readonly string[]): Instant {
    const now = this.nowMs();
    return instantAt(Math.max(now, ...this.gaveWay(documents, now).map((at) => at + 1)), "millisecond");
  }

  /** The present as milliseconds since the epoch. */
  nowMs(): number {
    return this.#clock.now();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** Runs the work, which refuses nothing, as one transaction in this package's scope, attributed to the caller. */
  write<T>(ctx: CallContext, work: (tx: Transaction) => T): T {
    const done = this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) }));
    if (!done.ok) throw new TypeError("analysis-proposals: a transaction was refused");
    return done.value;
  }

  /** Runs the work as one transaction in this package's scope, attributed to the caller; a refusal it returns undoes it. */
  transact<T, C extends string>(ctx: CallContext, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`analysis-proposals: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the assistant may suggest something to a member, for the request named or for none, as the reader answers now;
 *  never while there is no reader. */
// canon:vq7txc — The assistant's suggestions in analysis are off until a member switches them on for their own account
export const mayBeSuggested = (state: ProposalsState, member: Actor, request: string | null): boolean =>
  state.suggestions?.(member, request) === true;
