// The state of datasets, which its handle is: the store handle, the holds and handles it is given, the port the
// composition root binds, the clock, and the slot a higher package fills at startup. It holds nothing read from
// storage, so nothing outlives a request.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PositionReader, ProjectFence } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import { type OutsideReader, passageStands, standsOutside } from "@civicsmith/kernel-passages";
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
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { Obligations } from "@civicsmith/substrate-obligations";
import type { OfficeActs } from "@civicsmith/substrate-office-acts";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { People } from "@civicsmith/substrate-people";
import type { Time } from "@civicsmith/substrate-time";
import type { CaptureReader, DatasetsStart, HypothesisTest, KeptReader } from "../contract.ts";
import { Asking } from "./asking.ts";
import { PRODUCED_BY } from "./declare.ts";
import { EXPUNGED } from "./tables.ts";

export class DatasetsState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly money: Money;
  readonly time: Time;
  readonly obligations: Obligations;
  readonly officeActs: OfficeActs;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly people: People;
  readonly #jurisdiction: () => Jurisdiction;
  /** The record's own answer of what an id names, `null` for a row alone, since no package's reader is given. */
  readonly #rowKind: ReturnType<OutsideReader>;
  readonly position: PositionReader;
  readonly fence: ProjectFence;
  readonly captures: CaptureReader;
  readonly #keptFrom: KeptReader;
  readonly #kept = new WeakMap<CallContext, ReturnType<KeptReader>>();
  readonly randomness: Randomness;
  readonly #clock: Clock;
  /** What is being asked of frozen tables within one answer: empty whenever anything else runs. */
  readonly asking = new Asking();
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
    this.officeActs = given.officeActs;
    this.entities = given.entities;
    this.organisations = given.organisations;
    this.people = given.people;
    this.#jurisdiction = given.jurisdiction;
    this.position = given.position;
    this.fence = given.fence;
    this.captures = given.captures;
    this.#keptFrom = given.keptFrom;
    this.randomness = given.randomness;
    this.#clock = given.clock;
    this.#rowKind = standsOutside(given.record, {})({ documents: [], within: [], projects: [] });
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

  /** Whether an id names another package's row, and so nothing that the record holds itself. */
  isRow(id: string): boolean {
    return this.#rowKind(id as Id<string>) === null;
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

  /** Whether a capture read a while ago is still the file its document stands by: once a file gave way, the copy is all
   *  there is to read. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  isFile(document: string, capture: string): boolean {
    const { now, gone } = originalsOf(this.record, document as Id<string>);
    return gone.length === 0 || now === capture;
  }

  /** What tells, asked as an act writes, whether a file of the document gave way since now, while the act waited: the
   *  same place may hold other words since, so the act judges again what it cites. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  fileMoved(document: string | null): () => boolean {
    const times = () => (document === null ? 0 : originalsGone(this.record, document as Id<string>).length);
    const before = times();
    return () => times() !== before;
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

  /** The present, for what is made of the documents as they stand now: later than the last time a file of one gave way,
   *  since what is made up to that instant counts as read in it (`readBefore`). */
  nowOf(documents: readonly string[]): Instant {
    const gone = documents.flatMap((document) =>
      originalsGone(this.record, document as Id<string>).map(({ at }) => Date.parse(at) + 1),
    );
    return instantAt(Math.max(this.#clock.now(), ...gone), "millisecond");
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
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call's sight takes in a project; whether its caller has joined it is `joined`'s to say. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
