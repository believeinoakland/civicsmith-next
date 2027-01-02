// This package's state, which its handle is: what it was given at startup, the hold norms gave it, and the readers of
// commitments made under contracts and of what is another edition of a norm. It holds nothing read from storage, so nothing outlives a request; the slot closes
// at the first call served.
import type { DateTime } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { passageStands } from "@civicsmith/kernel-passages";
import { bundleHeld, heldAndVisible, originalsGone, purgedBundle, wholeExpunging } from "@civicsmith/kernel-record";
import { append, type Row, read, run, type Statement, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { type AsJson, type CitedPassage, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  type BesideHold,
  BODY_KINDS,
  type Norm,
  type NormId,
  type NormKind,
  normOf,
} from "@civicsmith/substrate-norms";
import {
  dateGiven,
  type EventId,
  eventKnownAs,
  eventLost,
  eventOf,
  eventWithdrawn,
  keptAt,
  knownBy,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { EXPUNGED } from "./tables.ts";

export class BindingState {
  readonly given: C.NormBindingStart;
  commitments: C.CommitmentsReader | null = null;
  editions: C.EditionsReader | null = null;
  #hold: BesideHold | null = null;
  #served = false;

  constructor(given: C.NormBindingStart) {
    this.given = given;
  }

  static of(value: unknown): BindingState {
    if (!(value instanceof BindingState))
      throw new TypeError("norm-binding: the handle was not made by startNormBinding");
    return value;
  }

  /** Marks that a call has been served, which closes the slot, and answers the state. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  serve(): this {
    this.#served = true;
    return this;
  }

  get served(): boolean {
    return this.#served;
  }

  /** Keeps the hold norms gave, by which alone a proposal is taken up there. */
  held(hold: BesideHold): void {
    this.#hold = hold;
  }

  get hold(): BesideHold {
    if (this.#hold === null) throw new TypeError("norm-binding: the start did not fill norms' slot");
    return this.#hold;
  }

  now(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }

  /** The present, for what is made of the documents as they stand now: later than the last time a file of one gave way,
   *  since what is made up to that instant counts as read in it (`readBefore`); and, where it names events, when it is
   *  the caller's own by them (`keptAt`). */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  nowOf(documents: readonly string[], ctx: CallContext, events: readonly string[]): Instant {
    const now = this.given.clock.now();
    const gone = documents.flatMap((document) =>
      originalsGone(this.given.record, document as Id<string>).map(({ at }) => Date.parse(at) + 1),
    );
    const at = instantAt(Math.max(now, ...gone), "millisecond");
    return keptAt(this.given.time, ctx, events as readonly Id<string>[], at);
  }

  /** The present's year in UTC, which a new id carries. Ids are hints; nothing reads the year back out of one. */
  year(): number {
    return new Date(this.given.clock.now()).getUTCFullYear();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** Runs the work as one transaction in this package's scope, attributed to the caller. */
  transact<T, Codes extends string>(ctx: CallContext, work: (tx: Transaction) => Outcome<T, Codes>): Outcome<T, Codes> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
  }

  /** Whether the record holds the bundle, a document or a norm, and the call's sight may see it, a restriction
   *  included. */
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  sees(ctx: CallContext, bundle: string): boolean {
    const held = heldAndVisible(this.given.record, ctx, bundle as Id<string>);
    return held.ok && held.value.held === "bundle";
  }

  /** Whether what was read of the passage at that instant still stands, whoever may see it: not once it was taken out,
   *  nor from the commit in which its document was deleted, or in which the file it was read in gave way. A document
   *  that was only purged is hidden by sight alone. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  stands(passage: Pick<CitedPassage, "document"> & Partial<Pick<CitedPassage, "extent">>, at: Instant): boolean {
    const { record } = this.given;
    return (
      passageStands(record, passage as Parameters<typeof passageStands>[1], at) &&
      !this.#isGone(passage.document as Id<string>)
    );
  }

  /** Whether the document was deleted, purged since or not. */
  #isGone(document: Id<string>): boolean {
    const { record } = this.given;
    if (bundleHeld(record, document)) return false;
    return (
      !purgedBundle(record, document) ||
      wholeExpunging(record, document) !== null ||
      this.rows(sql`SELECT document FROM ${EXPUNGED.gone} WHERE document = ${document}`).length > 0
    );
  }

  /** Whether `substrate/time` answers the event to the call: it is held and the call may see what attests it; or did, till
   *  what the call saw of it was withdrawn, so that what names it stays, with a day that isn't known. No act rests anything
   *  new on one by this: it asks `isEvent`. Of one with others joined into it, what was kept by this id of it at the
   *  instant given is told to whoever knew it by that, or saw the one event by then (`knownBy`), and to nobody else. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  seesEvent(ctx: CallContext, event: string, at: Instant): boolean {
    const { time } = this.given;
    const read = eventOf(time, ctx, event);
    if (read.ok && !read.value.aliases.some((one) => one.startsWith("EVT-"))) return true;
    if (!read.ok && eventWithdrawn(time, ctx, event).length === 0) return false;
    return knownBy(time, ctx, event as Id<string>, at).length > 0;
  }

  /** Whether all that the call saw of an event, by which a row made at that instant goes, had been withdrawn as another,
   *  which it reads, was joined into it (`eventLost`). `seesEvent` answers no of it, since its id is that other's to the
   *  call: what goes by it stays, and can't be told, with no day and no event named. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  isLost(ctx: CallContext, event: string, at: Instant): boolean {
    return eventLost(this.given.time, ctx, event as Id<string>, at) === "withdrawn";
  }

  /** Whether what goes by an event is told to the call: one that it sees, or lost. */
  tellsBy(ctx: CallContext, event: string, at: Instant): boolean {
    return this.seesEvent(ctx, event, at) || this.isLost(ctx, event, at);
  }

  /** The id by which an event that the call is told of is answered to it, and by which what it writes names one
   *  (`eventKnownAs`), so that no id names another that was joined to it, and each member has their own still once two are
   *  parted. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  knownAs(ctx: CallContext, event: string): EventId {
    return eventKnownAs(this.given.time, ctx, event as Id<string>);
  }

  /** Whether the call sees the event as it stands now, so that something new may rest on it. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  isEvent(ctx: CallContext, event: unknown): boolean {
    return eventOf(this.given.time, ctx, event).ok;
  }

  /** The event's when as the call may read it: `null` where it is not answered to the call, where nothing states one,
   *  and where time says that the event gives none, being put off or canceled. */
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  whenOf(ctx: CallContext, event: unknown): AsJson<DateTime> | null {
    const read = eventOf(this.given.time, ctx, event);
    return read.ok ? dateGiven(read.value) : null;
  }

  /** The norm named by an id from outside, as the call may read it, or `null`. */
  norm(ctx: CallContext, id: unknown): Norm | null {
    if (typeof id !== "string") return null;
    const held = normOf(this.given.norms, ctx, id as NormId);
    return held.ok ? held.value : null;
  }

  /** The entity named, where the registry holds it and it is of a kind that can adopt or be bound. */
  body(ctx: CallContext, value: unknown): EntityId | null {
    const entity = entityOf(this.given.entities, ctx, value);
    return entity.ok && BODY_KINDS.includes(entity.value.kind) ? entity.value.id : null;
  }

  /** What tells whether a body is the one named: an office that was corrected and the one read in its place are one. It
   *  asks once of each body, so one answer over many norms makes it once. */
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  isBody(named: string): (body: string) => boolean {
    const read = new Map<string, EntityId>();
    const readAs = (body: string): EntityId => {
      const now = read.get(body) ?? this.given.readAs(body as EntityId);
      read.set(body, now);
      return now;
    };
    return (body) => body === named || readAs(body) === readAs(named);
  }
}

/** Whether the caller is a member acting in their own session: the only caller that adopts, records or decides. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether a norm of the kind binds whom it names alone, so that no office is outside it: a court's or an agency's
 *  decision. */
export const isDecision = (kind: NormKind): boolean => kind === "court" || kind === "agency";

/** Whether the call may fully see the project: it participates in it, or sees every project. */
export function fullySees(ctx: CallContext, project: string): boolean {
  const projects = ctx.sight.projects;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

/** Appends a row to one of this package's append-only tables; a refusal is a defect here. */
export function appendRow(
  tx: Transaction,
  table: Parameters<typeof append>[1],
  row: Parameters<typeof append>[2],
): void {
  const appended = append(tx, table, row);
  if (!appended.ok) throw new TypeError(`norm-binding: a row was refused (${appended.code})`);
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`norm-binding: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
