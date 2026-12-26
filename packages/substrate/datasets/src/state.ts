// The state of datasets, which its handle is: the store handle, the holds and handles it is given, the port the
// composition root binds, the clock, and the slot a higher package fills at startup. It holds nothing read from
// storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import type { SchedulerHold } from "@civicsmith/kernel-scheduler";
import {
  type Clock,
  type PackageStore,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Money } from "@civicsmith/substrate-money";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { Time } from "@civicsmith/substrate-time";
import type { CaptureReader, DatasetsStart, HypothesisTest, KeptReader } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";

export class DatasetsState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly money: Money;
  readonly time: Time;
  readonly obligations: Obligations;
  readonly #jurisdiction: () => Jurisdiction;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly #keptFrom: KeptReader;
  readonly #kept = new WeakMap<CallContext, ReturnType<KeptReader>>();
  readonly randomness: Randomness;
  readonly #clock: Clock;
  /** Whether this package has served a call: from then on its slot is closed. */
  served = false;
  hypothesis: HypothesisTest | null = null;

  constructor(given: DatasetsStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.money = given.money;
    this.time = given.time;
    this.obligations = given.obligations;
    this.#jurisdiction = given.jurisdiction;
    this.position = given.position;
    this.fence = given.fence;
    this.captures = given.captures;
    this.#keptFrom = given.keptFrom;
    this.randomness = given.randomness;
    this.#clock = given.clock;
  }

  static of(value: unknown): DatasetsState {
    if (!(value instanceof DatasetsState)) throw new TypeError("datasets: the handle was not made by startDatasets");
    return value;
  }

  /** Marks that a call was served, closing the slot. */
  serve(): DatasetsState {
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

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** The present's year in UTC, which a new id carries. */
  year(): number {
    return new Date(this.#clock.now()).getUTCFullYear();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** Runs the work, which refuses nothing, as one transaction in the meaning scope, attributed to the caller. */
  write<T>(ctx: CallContext, work: (tx: Transaction) => T): T {
    const done = this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) }));
    if (!done.ok) throw new TypeError("datasets: a transaction was refused");
    return done.value;
  }

  /** Runs the work as one transaction in the meaning scope, attributed to the caller; a refusal it returns undoes
   *  it. */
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
    throw new TypeError(`datasets: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call's sight takes in a project; whether its caller has joined it is `joined`'s to say. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
