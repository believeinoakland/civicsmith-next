// This package's state, which its handle is: what it was given at startup, and its two slots. It holds nothing read from
// storage, so nothing outlives a request; the slots close at the first call served.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import {
  bundleHeld,
  heldAndVisible,
  originalsGone,
  purgedBundle,
  readBundle,
  type VersionKey,
  wholeExpunging,
} from "@civicsmith/kernel-record";
import { type Row, read, run, type Statement, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { EXPUNGED } from "./tables.ts";

export class ActsState {
  readonly given: C.OfficeActsStart;
  texts: C.TextReader | null = null;
  kept: C.KeptReader | null = null;
  #served = false;

  constructor(given: C.OfficeActsStart) {
    this.given = given;
  }

  static of(value: unknown): ActsState {
    if (!(value instanceof ActsState)) throw new TypeError("office-acts: the handle was not made by startOfficeActs");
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

  now(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }

  /** The present to the second, as `substrate/obligations` takes the instant that something is read as of. */
  asOf(): Instant {
    return instantAt(this.given.clock.now(), "second");
  }

  /** The present, for what is read of a document as it stands now: later than the last time a file of it gave way, since
   *  what is read up to that instant counts as read in that file (`readBefore`). */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  nowOf(document: string): Instant {
    const gone = originalsGone(this.given.record, document as Id<string>).map(({ at }) => Date.parse(at) + 1);
    return instantAt(Math.max(this.given.clock.now(), ...gone), "millisecond");
  }

  /** The present's year in UTC, which a new id carries. */
  year(): number {
    return new Date(this.given.clock.now()).getUTCFullYear();
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** Runs the work as one transaction in this package's scope, attributed to the caller. */
  transact<T, Codes extends string, D extends object>(
    ctx: CallContext,
    work: (tx: Transaction) => Outcome<T, Codes, D>,
  ): Outcome<T, Codes, D> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work);
  }

  /** The document named, where the record holds it and the call's sight may see it, a restriction included. */
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  document(ctx: CallContext, id: string) {
    const held = heldAndVisible(this.given.record, ctx, id as Id<string>);
    return held.ok && held.value.held === "bundle" ? held.value : null;
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: string): VersionKey | null {
    const bundle = readBundle(this.given.record, ctx, document as Id<string>);
    return bundle.ok ? bundle.value.version : null;
  }

  /** Whether what was read of the document at that instant still stands, whoever may see it: not from the commit in which
   *  the document was deleted, or in which the file it was read in gave way. One that was only purged is hidden by sight
   *  alone. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2fvj3r — Expunging
  stands(document: string, at: Instant): boolean {
    const { record } = this.given;
    const id = document as Id<string>;
    if (bundleHeld(record, id)) return !readBefore(record, id, at);
    return (
      purgedBundle(record, id) &&
      wholeExpunging(record, id) === null &&
      this.rows(sql`SELECT document FROM ${EXPUNGED.gone} WHERE document = ${document}`).length === 0
    );
  }

  /** What tells whether two offices are one: one that was corrected and the one read in its place are. It asks once of
   *  each office. */
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  sameOffice(): (one: string, other: string) => boolean {
    const read = new Map<string, string>();
    const readAs = (office: string): string => {
      const now = read.get(office) ?? this.given.readAs(office as EntityId);
      read.set(office, now);
      return now;
    };
    return (one, other) => one === other || readAs(one) === readAs(other);
  }
}

/** Whether the caller is a member acting in their own session: the only caller that states, withdraws or decides. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call may fully see the project: it participates in it, or sees every project. */
export const seesProject = ({ sight: { projects } }: CallContext, project: string): boolean =>
  projects === "all" || projects.includes(project as Id<string>);

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`office-acts: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
