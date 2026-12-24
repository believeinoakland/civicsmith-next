// Action's state, which its handle is: what the composition root gave it, and the slots filled at startup. It holds
// nothing read from storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EdgeKind } from "@civicsmith/kernel-record";
import {
  type Actor,
  joinTransaction,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { OpenedReader } from "@civicsmith/slice-projects";
import type {
  ActionStart,
  Actions,
  BundleActionSource,
  OutwardActSource,
  RemovedUnderHoldSource,
  ReplyFollower,
} from "../contract.ts";
import { drawn } from "./ids.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED, SECRET } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-action"), "action's own name as an actor");

export class ActionState {
  readonly given: ActionStart;
  edge: EdgeKind | null = null;
  opened: OpenedReader | null = null;
  follower: ReplyFollower | null = null;
  /** Whether an op was called, after which nothing is registered any more. */
  served = false;
  readonly bundles = new Map<string, BundleActionSource>();
  readonly removals = new Map<string, RemovedUnderHoldSource>();
  readonly outward = new Map<string, OutwardActSource>();

  constructor(given: ActionStart) {
    this.given = given;
  }

  static of(value: Actions | ActionState): ActionState {
    if (!(value instanceof ActionState)) throw new TypeError("action: the handle was not made by startActions");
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

  /** The secret positions are sealed under, drawn where the store holds none, as at the first start and in a copy put
   *  back. */
  secret(): string {
    const held = () => textOrNull(this.row(sql`SELECT secret FROM ${SECRET} WHERE one = 1`)?.secret);
    const secret = held();
    if (secret !== null) return secret;
    const made = drawn(this.given.randomness, "secret");
    this.write(null, (tx) => runIn(tx, sql`INSERT INTO ${SECRET} (one, secret) VALUES (1, ${made})`));
    return made;
  }

  /** How far a feed was read, `null` at its start. */
  reached(name: string): string | null {
    return textOrNull(this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value);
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
export function nextPosition(state: ActionState, tx: Transaction, feed: "changed" | "under_hold"): number {
  const [last] = runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = ${`own ${feed}`}`);
  const position = Math.max(Number(last?.value ?? 0) + 1, state.now());
  setReached(tx, `own ${feed}`, String(position));
  return position;
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`action: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:6yerxn — A member takes every act that commits the team
export function actRefused(state: ActionState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Whether the call sees a project's own thinking. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Whether the call may learn that a project is: it reads its thinking, or has a place beside it, if only invited. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const knowsProject = (state: ActionState, ctx: CallContext, project: string): boolean =>
  ctx.class !== "stranger" &&
  (seesProject(ctx, project) || state.given.position(ctx, project as Id<string>) !== null) &&
  state.given.owners(project as Id<string>) !== null;

/** Why a member may not work in a project they name; `null` where they joined it, or name none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function positionRefused(
  state: ActionState,
  ctx: CallContext,
  project: string | null,
): "project_absent" | "not_a_participant" | "not_joined" | null {
  if (project === null) return null;
  const held = state.given.position(ctx, project as Id<string>);
  if (held === null) return "project_absent";
  if (held === "uninvited") return "not_a_participant";
  return held === "invited" ? "not_joined" : null;
}
