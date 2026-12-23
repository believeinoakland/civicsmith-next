// The docket's state, which its handle is: what the composition root gave it, the inbox's holds, and the one slot, filled
// at startup. It holds nothing read from storage, so nothing outlives a request.
import { contactFinder } from "@civicsmith/found-jurisdictions";
import type { InboxHold } from "@civicsmith/intake-sources";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { Docket, DocketStart, LateDisclosures } from "../contract.ts";
import { DOCKET_TEXT_MAX } from "./limits.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED } from "./tables.ts";
import { lineOf, wordsOf } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-docket"), "the docket's own name as an actor");

export class DocketState {
  readonly given: DocketStart;
  /** What the package that checks a case before it is signed offers; `null` until it does. */
  late: LateDisclosures | null = null;
  /** The holds on the two kinds of inbox item, of who claims standing and of anyone else. */
  #inbox: { readonly claimed: InboxHold; readonly unclaimed: InboxHold } | null = null;

  constructor(given: DocketStart) {
    this.given = given;
  }

  static of(value: Docket | DocketState): DocketState {
    if (!(value instanceof DocketState)) throw new TypeError("docket: the handle was not made by startDocket");
    return value;
  }

  get inbox(): { readonly claimed: InboxHold; readonly unclaimed: InboxHold } {
    if (this.#inbox === null) throw new TypeError("docket: its kinds of inbox item are not bound");
    return this.#inbox;
  }
  set inbox(holds: { readonly claimed: InboxHold; readonly unclaimed: InboxHold }) {
    this.#inbox = holds;
  }

  /** The present, in milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(actor: Actor | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work) as R;
  }
  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.transact(actor, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** How far a feed was read; `null` at its start. */
  reached(name: string): string | null {
    const row = this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`);
    return row === null ? null : String(row.value);
  }

  /** A text a member or a sender gave, as it is kept, or `null` for one that is malformed or tells a telephone number or
   *  a street address. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
  words(value: string, bound: keyof typeof DOCKET_TEXT_MAX): string | null {
    const most = DOCKET_TEXT_MAX[bound];
    const text = bound === "name" || bound === "origin" ? lineOf(value, most) : wordsOf(value, most);
    // An address on the web is no street, whatever its path says.
    if (text === null || (bound === "origin" && /^https?:\/\/\S+$/.test(text))) return text;
    return contactFinder(this.given.jurisdiction().view).in(text).length === 0 ? text : null;
  }
}

export function setReached(tx: Transaction, name: string, value: number | string): void {
  runIn(
    tx,
    sql`INSERT INTO ${REACHED} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
}

/** The next position of one of this package's feeds. It follows the clock and passes the last given, so that no two
 *  positions tell how many changes lie between them. */
// canon:m3nb22 — A count is a disclosure
export function nextPosition(state: DocketState, tx: Transaction, feed: TableDeclaration): number {
  const [last] = runIn(tx, sql`SELECT max(position) AS last FROM ${feed}`);
  return Math.max(Number(last?.last ?? 0) + 1, state.now());
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`docket: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:y34vs4 — Only an authenticated member's act writes record state
export function actRefused(state: DocketState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Whether a member owns a project now, being active in the team. */
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
export const owns = (state: DocketState, member: Actor, project: string): boolean =>
  state.given.owners(project as never)?.active.includes(member) === true;

/** Why a call may not do what is an owner's alone. An administrator does nothing here in an owner's place. */
export function ownerRefused(
  state: DocketState,
  ctx: CallContext,
  project: string,
): "not_a_session" | "not_an_owner" | null {
  if (!isSession(ctx)) return "not_a_session";
  return owns(state, ctx.caller, project) ? null : "not_an_owner";
}

/** Whether the call sees a project's own thinking. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
