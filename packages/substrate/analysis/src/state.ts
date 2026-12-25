// Analysis's state, which its handle is: the store handle, the holds and handles it is given, the ports the composition
// root binds, the clock, and the slot a higher package fills at startup. It holds nothing read from storage, so nothing
// outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { WorkHold } from "@civicsmith/kernel-work";
import type { Entities } from "@civicsmith/substrate-entities";
import type { ContributeReader, Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { Policies } from "@civicsmith/substrate-policies";
import type { Time } from "@civicsmith/substrate-time";
import type { AnalysisStart, CaptureReader, HypothesisTest, SheetEngine, SuggestionsReader } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";

export class AnalysisState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly obligations: Obligations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly policies: Policies;
  readonly #jurisdiction: () => Jurisdiction;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly sheets: SheetEngine | null;
  readonly #clock: Clock;
  /** Whether analysis has served a call: from then on its slots are closed. */
  served = false;
  hypothesis: HypothesisTest | null = null;
  suggestions: SuggestionsReader | null = null;

  constructor(given: AnalysisStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.entities = given.entities;
    this.time = given.time;
    this.money = given.money;
    this.organisations = given.organisations;
    this.obligations = given.obligations;
    this.norms = given.norms;
    this.bindings = given.bindings;
    this.policies = given.policies;
    this.#jurisdiction = given.jurisdiction;
    this.contribute = given.contribute;
    this.position = given.position;
    this.fence = given.fence;
    this.captures = given.captures;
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

  /** Whether the call's caller has joined a project, whatever their sight of it: custody sees projects never joined. */
  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  joined(ctx: CallContext, project: string): boolean {
    const position = this.position(ctx, project as Id<string>);
    return position === "joined" || position === "owner";
  }

  /** Whether what names this focus may be shown to the call: what names none, or a project the fence holds open. */
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  open(ctx: CallContext, focus: unknown): boolean {
    return focus === null || this.fence(ctx, String(focus) as Id<string>) === "open";
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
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
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call's sight takes in a project; whether its caller has joined it is `joined`'s to say. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
