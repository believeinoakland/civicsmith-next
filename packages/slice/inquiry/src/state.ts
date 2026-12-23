// Inquiry's state, which its handle is: what the composition root gave it, the edge kinds and the slots filled at
// startup. It holds nothing read from storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EdgeKind } from "@civicsmith/kernel-record";
import {
  type Actor,
  append,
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
import type { AcceptedFindingReader, InquiryStart, WorkOrder } from "../contract.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED } from "./tables.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-inquiry"), "inquiry's own name as an actor");

export type Edges = { readonly rests: EdgeKind; readonly relies: EdgeKind; readonly divided: EdgeKind };
type Feed = "changed" | "drawings" | "under_hold";

export class InquiryState {
  readonly given: InquiryStart;
  edges: Edges | null = null;
  order: WorkOrder | null = null;
  accepted: AcceptedFindingReader | null = null;
  readonly openers = new Map<string, object>();

  constructor(given: InquiryStart) {
    this.given = given;
  }

  static of(value: unknown): InquiryState {
    if (!(value instanceof InquiryState)) throw new TypeError("inquiry: the handle was not made by startInquiry");
    return value;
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
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    const actor: Actor = ctx?.caller ?? ITSELF;
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  /** Runs work that refuses nothing as one transaction. */
  write<T>(ctx: CallContext | null, work: (tx: Transaction) => T): T {
    return must(
      this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }

  /** Where a consumer stands in a feed, `null` at its start. */
  reached(name: string): string | null {
    const row = this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`);
    return row === null ? null : String(row.value);
  }
}

export function setReached(tx: Transaction, name: string, value: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${REACHED} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
}

/** The next position of one of this package's feeds. It follows the clock and passes the last given, so that no two
 *  positions tell how many changes lie between them, and none is given again after a purge. */
// canon:m3nb22 — A count is a disclosure
export function nextPosition(state: InquiryState, tx: Transaction, feed: Feed): number {
  const [last] = runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = ${`feed ${feed}`}`);
  const position = Math.max(Number(last?.value ?? 0) + 1, state.now());
  setReached(tx, `feed ${feed}`, String(position));
  return position;
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

/** Adds a new row to an append-only table; that its key is held already is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  must(append(tx, table, row), "a new row");
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`inquiry: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:bc7et1 — A member opens a question, and cites and withdraws its legs
export function actRefused(state: InquiryState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Whether the call sees a project in full, and its material is not kept from it. */
export const sees = (ctx: CallContext, project: Id<string> | string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Whether the call may learn that a project is there at all. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const mayLearnOf = (state: InquiryState, ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || state.given.fence(ctx, project as Id<string>) === "open";
