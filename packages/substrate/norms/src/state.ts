// The core's state, which its handle is: what it was given at startup, the layers' registrations, the names
// `kernel/dimension` gave the relationship kinds, and the commitments slot. It holds nothing read from storage, so
// nothing outlives a request; registration closes at `openNorms`, the slot at the first call served.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Row, read, run, type Statement, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type { AsJson } from "@civicsmith/substrate-entities";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { isObject } from "./shapes.ts";
import { NORM } from "./tables.ts";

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

export class NormsState {
  readonly given: C.NormsStart;
  readonly layers: Layer[] = [];
  readonly kinds = new Map<C.NormKind, { readonly layer: Layer; readonly registration: C.KindRegistration }>();
  readonly roles = new Map<C.RelationRole, { readonly layer: Layer; readonly claim: C.RoleClaim }>();
  readonly own = new Map<string, { readonly layer: Layer; readonly own: C.OwnKind }>();
  /** The kinds `kernel/dimension` named at `openNorms`, by their names. */
  readonly kindInfo = new Map<RelationshipKindName, KindInfo>();
  opened = false;
  commitments: C.CommitmentsReader | null = null;
  #served = false;

  constructor(given: C.NormsStart) {
    this.given = given;
  }

  static of(value: unknown): NormsState {
    if (!(value instanceof NormsState)) throw new TypeError("norms: the handle was not made by startNorms");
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

  get record() {
    return this.given.record;
  }

  now(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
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

  /** Whether the record holds the document as a bundle and the call's sight may see it, a restriction included. */
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  sees(ctx: CallContext, document: string): boolean {
    const held = heldAndVisible(this.given.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle";
  }

  /** Whether `substrate/time` answers the event to the call: it is held and the call may see what attests it. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  seesEvent(ctx: CallContext, event: unknown): boolean {
    return eventOf(this.given.time, ctx, event).ok;
  }

  /** The event's when as the call may read it: `null` where it is not answered to the call, where nothing states one,
   *  and while the event is put off, since the day it then holds is the one it did not happen on. */
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  whenOf(ctx: CallContext, event: unknown): AsJson<DateTime> | null {
    const read = eventOf(this.given.time, ctx, event);
    return read.ok && !read.value.putOff ? read.value.when : null;
  }

  /** The norm's row where the core holds it and the call may see its bundle; `null` otherwise, for an unseen restricted
   *  norm exactly as for an id no norm has. */
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  normRow(ctx: CallContext, id: unknown, tx: Transaction | null = null): Row | null {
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
    return row === null ? null : Number(row.write_order);
  }

  /** The norms after a place in the order they were declared, at most so many, whether or not the call sees them. */
  declaredAfter(place: number, limit: number): readonly Row[] {
    return this.rows(sql`SELECT * FROM ${NORM} WHERE write_order > ${place} ORDER BY write_order LIMIT ${limit}`);
  }
}

/** Whether the caller is a member acting in their own session: the only caller that declares, adopts, confirms or
 *  records. */
// canon:4dtcrr — Only a member declares a norm, and nothing a machine writes is a norm
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call may fully see the project: it participates in it, or sees every project. */
export function fullySees(ctx: CallContext, project: string): boolean {
  const projects = ctx.sight.projects;
  return projects === "all" || projects.includes(project as Id<string>);
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`norms: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
