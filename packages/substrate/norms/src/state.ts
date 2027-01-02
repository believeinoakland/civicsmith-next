// The core's state, which its handle is: what it was given at startup, the layers' registrations, the names
// `kernel/dimension` gave the relationship kinds, what stands beside norms, and what tells of documents' texts and of a target's
// limit. It holds nothing read from storage, so nothing outlives a request; registration closes at `openNorms`, the slots at the first call served.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { passageStands, readBefore } from "@civicsmith/kernel-passages";
import { bundleHeld, heldAndVisible, type MechanicalOperation, originalsGone } from "@civicsmith/kernel-record";
import { type Row, read, run, type Statement, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import {
  dateGiven,
  type EventId,
  eventDateHeld,
  eventKnownAs,
  eventLost,
  eventOf,
  eventWithdrawn,
  keptAt,
  knownBy,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { isObject } from "./shapes.ts";
import { EXPUNGED, NORM } from "./tables.ts";

/** One layer as it registered. */
export type Layer = {
  readonly name: C.LayerRegistration["layer"];
  readonly registration: C.LayerRegistration;
};

/** A relationship kind the core holds: its set, the layer that writes it, the kinds its ends may be, its hub bound, and
 *  for a core role, the role. */
export type KindInfo = {
  readonly name: RelationshipKindName;
  readonly set: string;
  readonly layer: Layer;
  readonly from: readonly C.NormKind[] | null;
  readonly to: readonly C.NormKind[] | null;
  readonly hubBound: number;
  readonly role: C.RelationRole | null;
};

/** The hub bound of each role the core registers. */
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export const ROLE_HUB_BOUND = 1000;

/** What a read that no call asks is given in place of a call's context: it applies no sight, and is told of whatever is
 *  held. A case of its own, so that no context is made up for it. */
export const NO_SIGHT = "no_sight";

/** Whose sight a read applies: that of the call whose context it is, or none. */
export type Asker = CallContext | typeof NO_SIGHT;

export class NormsState {
  readonly given: C.NormsStart;
  readonly layers: Layer[] = [];
  readonly kinds = new Map<C.NormKind, { readonly layer: Layer; readonly registration: C.KindRegistration }>();
  readonly roles = new Map<C.RelationRole, { readonly layer: Layer; readonly claim: C.RoleClaim }>();
  readonly own = new Map<string, { readonly layer: Layer; readonly own: C.OwnKind }>();
  /** The kinds `kernel/dimension` named at `openNorms`, by their names. */
  readonly kindInfo = new Map<RelationshipKindName, KindInfo>();
  opened = false;
  beside: C.BesideNorms | null = null;
  texts: C.TextsRead | null = null;
  limits: C.LimitReader | null = null;
  /** The operation by which a norm's bundle is written without what an expunged document said, once registered. */
  operation: MechanicalOperation | null = null;
  #served = false;

  constructor(given: C.NormsStart) {
    this.given = given;
  }

  static of(value: unknown): NormsState {
    if (!(value instanceof NormsState)) throw new TypeError("norms: the handle was not made by startNorms");
    return value;
  }

  /** Marks that a call has been served, which closes the slots, and answers the state. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  serve(): this {
    this.#served = true;
    return this;
  }

  get served(): boolean {
    return this.#served;
  }

  get record() {
    return this.given.record;
  }

  /** The tables by which norms follow what was expunged, and what gave way. */
  get expunged() {
    return EXPUNGED;
  }

  taking(): MechanicalOperation {
    if (this.operation === null) throw new TypeError("norms: the core was not started");
    return this.operation;
  }

  now(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }

  /** When something read now of documents is held as made: the present, or just after the present file of one took its
   *  place where the clock hasn't moved since, so that it is never taken for read in the one before; and, where it names
   *  events, when it is the member's own by them (`keptAt`). */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  readAt(documents: readonly string[], ctx: CallContext, events: readonly string[]): Instant {
    const since = documents.flatMap((one) => originalsGone(this.given.record, one as Id<string>).at(-1)?.at ?? []);
    const at = instantAt(Math.max(this.given.clock.now(), ...since.map((gone) => Date.parse(gone) + 1)), "millisecond");
    return keptAt(this.given.time, ctx, events as readonly Id<string>[], at);
  }

  /** The present's year in UTC, which a new id carries. Ids are hints; nothing reads the year back out of one. */
  year(): number {
    return new Date(this.given.clock.now()).getUTCFullYear();
  }

  /** The zone the active profiles state, read afresh at each call, or `null`. */
  zone(): string | null {
    const zone = this.given.jurisdiction().view.time_zone;
    if (!isObject(zone)) return null;
    return typeof zone.value === "string" ? zone.value : null;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** Rows answered through the transaction when one is open, else read. */
  rowsIn(tx: Transaction | null, statement: Statement): readonly Row[] {
    return tx === null ? this.rows(statement) : runIn(tx, statement);
  }

  /** Runs the work as one transaction in the core's scope, attributed to the caller. */
  transact<T, Codes extends string>(ctx: CallContext, work: (tx: Transaction) => Outcome<T, Codes>): Outcome<T, Codes> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
  }

  /** Whether the record holds the document as a bundle and the call's sight may see it, a restriction included; with no
   *  sight, whether the record holds it live. */
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  sees(ctx: Asker, document: string): boolean {
    if (ctx === NO_SIGHT) return bundleHeld(this.given.record, document as Id<string>);
    const held = heldAndVisible(this.given.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle";
  }

  /** Whether the call may see a passage kept by a row made at that instant: it sees the document, and the passage was
   *  read in the file that the document has now. Every read that rests on a passage asks this, and none the passage's
   *  place first, since one that was emptied has none. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  seesPassage(ctx: Asker, one: CitedPassage, at: Instant): boolean {
    return this.sees(ctx, one.document) && this.stands(one, at);
  }

  /** Whether a passage kept by a row made at that instant was read in the file its document has now, whoever may see it;
   *  one emptied wasn't. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  stands(one: CitedPassage, at: Instant): boolean {
    return passageStands(this.given.record, one as unknown as Parameters<typeof passageStands>[1], at);
  }

  /** Whether a file of the document gave way since that instant. */
  wentBefore(document: Id<string>, at: Instant): boolean {
    return readBefore(this.given.record, document, at);
  }

  /** Whether `substrate/time` answers the event to the call: it is held and the call may see what attests it; or did, till
   *  what the call saw of it was withdrawn, so that what names it stays, with a day that isn't known. No act rests anything
   *  new on one by this (`eventSeen`). Of one with others joined into it, what was kept by this id of it at the instant
   *  given is told to whoever knew it by that, or saw the one event by then (`knownBy`), and to nobody else. With no sight
   *  none is hidden, and one that nothing states any more has no when (`whenOf`). */
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  seesEvent(ctx: Asker, event: string, at: Instant): boolean {
    if (ctx === NO_SIGHT) return true;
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
  isLost(ctx: Asker, event: string, at: Instant): boolean {
    return ctx !== NO_SIGHT && eventLost(this.given.time, ctx, event as Id<string>, at) === "withdrawn";
  }

  /** Whether what goes by an event is told to the call: one that it sees, or lost. */
  tellsBy(ctx: Asker, event: string, at: Instant): boolean {
    return this.seesEvent(ctx, event, at) || this.isLost(ctx, event, at);
  }

  /** The id by which an event that the call is told of is answered to it, and by which what it writes names one: the one
   *  given, where it knew the event by that (`eventKnownAs`), so that no id names another that was joined to it, and each
   *  member has their own still once two are parted. What is asked within goes by the id that is kept. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  knownAs(ctx: CallContext, event: string): EventId {
    const read = eventOf(this.given.time, ctx, event);
    const isOne = read.ok && !read.value.aliases.some((one) => one.startsWith("EVT-"));
    return isOne ? (event as EventId) : eventKnownAs(this.given.time, ctx, event as Id<string>);
  }

  /** The event's when as the call may read it: `null` where it is not answered to the call, where nothing states one,
   *  and where time says that the event gives none, being put off or canceled. */
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  whenOf(ctx: Asker, event: unknown): AsJson<DateTime> | null {
    if (ctx === NO_SIGHT) return eventDateHeld(this.given.time, event);
    const read = eventOf(this.given.time, ctx, event);
    return read.ok ? dateGiven(read.value) : null;
  }

  /** The norm's row where the core holds it and the call may see its bundle; `null` otherwise, for an unseen restricted
   *  norm exactly as for an id no norm has. */
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  normRow(ctx: Asker, id: unknown, tx: Transaction | null = null): Row | null {
    if (typeof id !== "string") return null;
    const [row] = this.rowsIn(tx, sql`SELECT * FROM ${NORM} WHERE id = ${id}`);
    if (row === undefined) return null;
    return this.sees(ctx, id) ? row : null;
  }

  /** Where in the order of declaring a page after the norm goes on from, or `null` where the call sees no such norm. An
   *  id is drawn at random and orders nothing; the place itself counts hidden norms too, so it is never answered. */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  placeAfter(ctx: CallContext, id: unknown): number | null {
    const row = this.normRow(ctx, id);
    return row === null ? null : placeOf(row);
  }

  /** The norms after a place in the order they were declared, at most so many, whether or not the call sees them. */
  declaredAfter(place: number, limit: number): readonly Row[] {
    // Each half is read in the order of an index of its own; a norm added again is a rare one.
    const [written, again] = [
      sql`SELECT * FROM ${NORM} WHERE write_order > ${place} AND place IS NULL ORDER BY write_order LIMIT ${limit}`,
      sql`SELECT * FROM ${NORM} WHERE place > ${place} ORDER BY place LIMIT ${limit}`,
    ].map((statement) => this.rows(statement)) as [readonly Row[], readonly Row[]];
    if (again.length === 0) return written;
    return [...written, ...again].sort((a, b) => placeOf(a) - placeOf(b)).slice(0, limit);
  }
}

/** The place in which a norm, a force or a relation was written, one added again since included (`src/expunged.ts`). */
export const placeOf = (row: Row): number => Number(row.place ?? row.write_order);

/** Before any file could give way: when a portion was held whose instant wasn't kept. */
const UNDATED = instantAt(0, "millisecond");

/** When a norm was declared, or a fact beside one recorded, by which a passage that its row keeps is told from one read
 *  in a file that the document has now. */
export const madeAt = (row: Row): Instant => (row.declared_at ?? row.at ?? UNDATED) as Instant;

/** Whether the caller is a member acting in their own session: the only caller that declares, adopts, confirms or
 *  records. */
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`norms: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
