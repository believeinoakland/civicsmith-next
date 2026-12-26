// This package's state, which its handle is: what the composition root gave it, and the reader of what was measured. It
// holds nothing read from storage, so nothing outlives a request.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Row, read, run, type Statement, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { armCiting } from "@civicsmith/slice-citing";
import type { ContradictionActs, ContradictionActsStart, MeasuredReader } from "../contract.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED } from "./tables.ts";

export class ActsState {
  readonly given: ContradictionActsStart;
  measured: MeasuredReader | null = null;

  constructor(given: ContradictionActsStart) {
    this.given = given;
  }
  static of(value: ContradictionActs): ActsState {
    if (!(value instanceof ActsState))
      throw new TypeError("contradiction-acts: the handle was not made by startContradictionActs");
    return value;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, work) as R;
  }
  /** Runs work that refuses nothing as one transaction. */
  write<T>(ctx: CallContext, work: (tx: Transaction) => T): T {
    return must(
      this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }

  /** How far a feed was read, `null` at its start. */
  reached(name: string): number | null {
    const [row] = this.rows(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`);
    return row === undefined ? null : Number(row.value);
  }

  /** Leaves the alarm armed at what the consumers of a conflict want, and, once a question was written, at what those
   *  that read of it do. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async armed(isQuestions = false): Promise<void> {
    await arm(this.given.scheduler);
    if (isQuestions) await armCiting(this.given.citing);
  }
}

export function setReached(tx: Transaction, name: string, value: number): void {
  runIn(
    tx,
    sql`INSERT INTO ${REACHED} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`contradiction-acts: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export function actRefused(state: ActsState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Why a member may not work in a project they name; `null` where they joined it, or name none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function positionRefused(
  state: ActsState,
  ctx: CallContext,
  project: string | null,
): "project_absent" | "not_a_participant" | "not_joined" | null {
  if (project === null) return null;
  const held = state.given.position(ctx, project as Id<string>);
  if (held === null) return "project_absent";
  if (held === "uninvited") return "not_a_participant";
  return held === "invited" ? "not_joined" : null;
}
