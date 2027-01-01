// Analysis's state, which its handle is: the store handle, the holds and handles it is given, the ports the composition
// root binds, the clock, and the slots higher packages fill at startup. It holds nothing read from storage, so nothing
// outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { passageStands } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  expungedSeen,
  heldAndVisible,
  originalsGone,
  originalsOf,
  purgedBundle,
  type RecordHold,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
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
import type { CaptureReader, Datasets, HypothesisTest, KeptReader } from "@civicsmith/substrate-datasets";
import type { Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Policies } from "@civicsmith/substrate-policies";
import type { Time } from "@civicsmith/substrate-time";
import type { AnalysisStart, SheetEngine } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { EXPUNGED } from "./tables.ts";

/** What stands before a project's id where a mark names it, since the record answers for no project. */
const AS_PROJECT = "project:";
export const asProject = (project: string): string => `${AS_PROJECT}${project}`;

export class AnalysisState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly datasets: Datasets;
  readonly time: Time;
  readonly money: Money;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly lineSeenBy: AnalysisStart["lineSeenBy"];
  readonly policies: Policies;
  readonly #jurisdiction: () => Jurisdiction;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly #keptFrom: KeptReader;
  readonly #kept = new WeakMap<CallContext, ReturnType<KeptReader>>();
  readonly figures: AnalysisStart["figures"];
  readonly sheets: SheetEngine | null;
  readonly #clock: Clock;
  /** Whether analysis has served a call: from then on its slots are closed. */
  served = false;
  hypothesis: HypothesisTest | null = null;
  account: ((id: Id<string>) => boolean) | null = null;

  constructor(given: AnalysisStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.datasets = given.datasets;
    this.time = given.time;
    this.money = given.money;
    this.obligations = given.obligations;
    this.norms = given.norms;
    this.bindings = given.bindings;
    this.lineSeenBy = given.lineSeenBy;
    this.policies = given.policies;
    this.#jurisdiction = given.jurisdiction;
    this.position = given.position;
    this.fence = given.fence;
    this.captures = given.captures;
    this.#keptFrom = given.keptFrom;
    this.figures = given.figures;
    this.sheets = given.sheets;
    this.#clock = given.clock;
  }

  static of(value: unknown): AnalysisState {
    if (!(value instanceof AnalysisState)) throw new TypeError("analysis: the handle was not made by startAnalysis");
    return value;
  }

  /** Marks that analysis has served a call, closing its slots. */
  serve(): AnalysisState {
    this.served = true;
    return this;
  }

  /** Tells what is kept from a call, made once for each: the answer holds for that call alone. */
  keptFrom(ctx: CallContext): ReturnType<KeptReader> {
    const kept = this.#kept.get(ctx) ?? this.#keptFrom(ctx);
    this.#kept.set(ctx, kept);
    return kept;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** The zone the jurisdiction holds, or `UTC` where it holds none. */
  zone(): string {
    const zone = this.jurisdiction().view.time_zone;
    if (typeof zone !== "object" || zone === null || Array.isArray(zone)) return "UTC";
    const value = (zone as { readonly [key: string]: unknown }).value;
    return typeof value === "string" ? value : "UTC";
  }

  /** Whether the record holds the id (a document's bundle, or a row) and the call may see it. */
  sees(ctx: CallContext, id: string): boolean {
    return heldAndVisible(this.record, ctx, id as Id<string>).ok;
  }

  /** Whether the call sees the document, or could as it was expunged. */
  saw(ctx: CallContext, document: string): boolean {
    return this.sees(ctx, document) || expungedSeen(this.record, ctx, document as Id<string>) !== null;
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

  /** Whether the call may see the document, and what was read of the passage at that instant still stands. */
  reads(ctx: CallContext, passage: { readonly document: string; readonly extent?: unknown }, at: Instant): boolean {
    return this.sees(ctx, passage.document) && this.stands(passage, at);
  }

  /** Whether a capture read a while ago is still the file its document stands by: once a file gave way, the copy is all
   *  there is to read. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  isFile(document: string, capture: string): boolean {
    const { now, gone } = originalsOf(this.record, document as Id<string>);
    return gone.length === 0 || now === capture;
  }

  /** When a file of one of the documents gave way, each time from the instant given on, as milliseconds. */
  gaveWay(documents: readonly string[], since: number): readonly number[] {
    return [...new Set(documents)]
      .flatMap((document) => originalsGone(this.record, document as Id<string>).map(({ at }) => Date.parse(at)))
      .filter((at) => at >= since);
  }

  /** Whether the call's caller has joined a project, whatever their sight of it: custody sees projects never joined. */
  joined(ctx: CallContext, project: string): boolean {
    const position = this.position(ctx, project as Id<string>);
    return position === "joined" || position === "owner";
  }

  /** Whether what names this focus may be shown to the call: what names none, or a project the fence holds open. */
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  open(ctx: CallContext, focus: unknown): boolean {
    return focus === null || this.fence(ctx, String(focus) as Id<string>) === "open";
  }

  /** Whether the call sees one of what a mark names: a document or a row of the record; or the project that a table was
   *  made in (`asProject`), which may be hidden afterwards. */
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  shows(ctx: CallContext, named: string): boolean {
    return named.startsWith(AS_PROJECT) ? this.open(ctx, named.slice(AS_PROJECT.length)) : this.sees(ctx, named);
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

  /** The present's year in UTC, which a new id carries. */
  year(): number {
    return new Date(this.#clock.now()).getUTCFullYear();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** Runs the work, which refuses nothing, as one transaction in analysis's scope, attributed to the caller. */
  write<T>(ctx: CallContext, work: (tx: Transaction) => T): T {
    const done = this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) }));
    if (!done.ok) throw new TypeError("analysis: a transaction was refused");
    return done.value;
  }

  /** Runs the work as one transaction in analysis's scope, attributed to the caller; a refusal it returns undoes it. */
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
    throw new TypeError(`analysis: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call's sight takes in a project; whether its caller has joined it is `joined`'s to say. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
