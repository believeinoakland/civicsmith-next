// Obligations' state, which its handle is: the store handle, the holds and handles it is given, the jurisdiction
// reader, the clock, the names `kernel/dimension` gave its kinds, and the slots higher packages fill at startup. It
// holds nothing read from storage, so nothing outlives a request.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import type { PositionReader } from "@civicsmith/kernel-authority";
import type { DimensionHold, RelationshipKindName } from "@civicsmith/kernel-dimension";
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
import type { Calendar } from "@civicsmith/substrate-calendar";
import type { Contracts } from "@civicsmith/substrate-contracts";
import type { CitedPassage, Entities } from "@civicsmith/substrate-entities";
import type { Money } from "@civicsmith/substrate-money";
import type { NormBindings } from "@civicsmith/substrate-norm-binding";
import type { Norm, Norms } from "@civicsmith/substrate-norms";
import type { Organisations } from "@civicsmith/substrate-organisations";
import type { DayReader, Time } from "@civicsmith/substrate-time";
import type {
  EvidenceAgain,
  HypothesisTest,
  ObligationsStart,
  OccurrenceEvidence,
  ProceedingReader,
  TextReader,
  TriggerSource,
} from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { whole } from "./shapes.ts";
import { EXPUNGED } from "./tables.ts";

/** What higher packages registered at startup. */
export type Slots = {
  readonly evidence: Map<string, OccurrenceEvidence>;
  /** Of the sources of evidence by their names, what has one ask anew by what its evidence is stale, where it gave that. */
  readonly again: Map<string, EvidenceAgain>;
  readonly triggers: Map<string, TriggerSource>;
  proceedings: ProceedingReader | null;
  hypothesis: HypothesisTest | null;
  texts: TextReader | null;
  days: DayReader | null;
};

/** The names `kernel/dimension` gave obligations' kinds. */
export type KindNames = {
  readonly owes: RelationshipKindName;
  readonly owedTo: RelationshipKindName;
  readonly holdsPower: RelationshipKindName;
  readonly metBy: RelationshipKindName;
  readonly usedIn: RelationshipKindName;
};

export class ObligationsState {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly dimension: DimensionHold;
  readonly record: RecordHold;
  readonly scheduler: SchedulerHold;
  readonly work: WorkHold;
  readonly entities: Entities;
  readonly time: Time;
  readonly calendar: Calendar;
  readonly money: Money;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly contracts: Contracts;
  readonly #jurisdiction: () => Jurisdiction;
  readonly #position: PositionReader;
  readonly #clock: Clock;
  kinds: KindNames | null = null;
  /** Whether obligations has served a call: from then on no slot is filled. */
  served = false;
  readonly slots: Slots = {
    evidence: new Map(),
    again: new Map(),
    triggers: new Map(),
    proceedings: null,
    hypothesis: null,
    texts: null,
    days: null,
  };

  constructor(given: ObligationsStart) {
    this.store = given.store;
    this.ops = given.ops;
    this.dimension = given.dimension;
    this.record = given.record;
    this.scheduler = given.scheduler;
    this.work = given.work;
    this.entities = given.entities;
    this.time = given.time;
    this.calendar = given.calendar;
    this.money = given.money;
    this.organisations = given.organisations;
    this.norms = given.norms;
    this.bindings = given.bindings;
    this.contracts = given.contracts;
    this.#position = given.position;
    this.#jurisdiction = given.jurisdiction as unknown as () => Jurisdiction;
    this.#clock = given.clock;
  }

  static of(value: unknown): ObligationsState {
    if (!(value instanceof ObligationsState))
      throw new TypeError("obligations: the handle was not made by startObligations");
    return value;
  }

  /** Whether the call's caller has joined a project, whatever their sight of it: custody sees projects never joined. */
  // canon:9vkpjy — Every act on a project checks the actor's own position
  joined(ctx: CallContext, project: string): boolean {
    const position = this.#position(ctx, project as Id<string>);
    return position === "joined" || position === "owner";
  }

  #listed: WeakMap<CallContext, Map<string, readonly Norm[]>> | null = null;
  /** What a call lists of the norms of each kind (`endingNorms`), kept for this turn alone, while nothing else runs: some
   *  thousands of acts are asked about in one. */
  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  listedBy(ctx: CallContext): Map<string, readonly Norm[]> {
    if (this.#listed === null) {
      this.#listed = new WeakMap();
      void Promise.resolve().then(() => {
        this.#listed = null;
      });
    }
    const listed = this.#listed.get(ctx) ?? new Map<string, readonly Norm[]>();
    this.#listed.set(ctx, listed);
    return listed;
  }

  /** What is being asked of whom a calculation is stale to (`keys-seen.ts`), within one answer: empty whenever anything else
   *  runs. */
  readonly askedStale = new Set<string>();

  /** Marks that obligations has served a call, closing every slot. */
  serve(): ObligationsState {
    this.served = true;
    return this;
  }

  /** The names of obligations' kinds; asked before they were registered, it is a defect. */
  names(): KindNames {
    if (this.kinds === null) throw new TypeError("obligations: the kinds were not registered");
    return this.kinds;
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): Jurisdiction {
    return this.#jurisdiction();
  }

  /** The zone the jurisdiction holds, or UTC where it holds none: the zone local days are read in. */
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

  /** Whether what was read of the passage at that instant still stands, whoever may see it: not once it was taken out,
   *  nor from the commit in which its document was deleted, or in which the file it was read in gave way. A document
   *  that was only purged is hidden by sight alone. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  stands(passage: Pick<CitedPassage, "document"> & Partial<Pick<CitedPassage, "extent">>, at: Instant): boolean {
    return (
      passageStands(this.record, passage as Parameters<typeof passageStands>[1], at) &&
      !this.#isGone(passage.document as Id<string>)
    );
  }

  /** Whether what was read at that instant somewhere in the document still stands, as `stands` says. */
  standsIn(document: string, at: Instant): boolean {
    return this.stands(whole(document), at);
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

  /** What tells, asked as an act writes, whether a file of one of the documents gave way since now, while the act
   *  waited: the same place may hold other words since, so the act judges again what it cites. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  filesOf(documents: readonly string[]): () => boolean {
    const gaveWay = (document: string) => originalsGone(this.record, document as Id<string>).length;
    const files = [...new Set(documents)].map((document) => ({ document, times: gaveWay(document) }));
    return () => files.some(({ document, times }) => gaveWay(document) !== times);
  }

  /** The present, to the second. */
  now(): Instant {
    return instantAt(this.#clock.now(), "second");
  }

  /** The present, to the second, for what is made of the documents as they stand now: the second after the last file of
   *  one gave way where that was within this one or is dated ahead of it, since what is made up to that instant counts
   *  as read in it (`readBefore`). */
  nowOf(documents: readonly string[]): Instant {
    const now = this.now();
    const gone = [...new Set(documents)]
      .flatMap((document) => originalsGone(this.record, document as Id<string>).map(({ at }) => Date.parse(at)))
      .filter((at) => at >= Date.parse(now));
    return gone.length === 0 ? now : instantAt(Math.max(...gone) + 1000, "second");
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
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`obligations: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own session. */
// canon:843ch5 — Who does what with obligations: the member, the system and the assistant
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Runs the work as one transaction in obligations' scope, attributed to the caller. */
export function inTransaction<T, C extends string = never>(
  state: ObligationsState,
  ctx: CallContext,
  work: (tx: Transaction) => Outcome<T, C>,
): Outcome<T, C> {
  return transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
}

/** Whether the call's sight holds a project. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
