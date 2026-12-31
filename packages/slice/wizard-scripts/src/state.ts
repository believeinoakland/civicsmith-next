// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request. And the ways to a script's rows, which every act and read goes by.

import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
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
import type * as C from "../contract.ts";
import { PRODUCED_BY, SCRIPT_ID } from "./declare.ts";
import { BODY, STANDING } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that is nobody's act. */
const ITSELF = must(parseActor("wizard-scripts"), "the package's own name as an actor");

export class State {
  readonly given: C.WizardScriptsStart;
  constructor(given: C.WizardScriptsStart) {
    this.given = given;
  }
  static of(handle: C.WizardScripts | State): State {
    if (!(handle instanceof State))
      throw new TypeError("wizard-scripts: the handle was not made by startWizardScripts");
    return handle;
  }
  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return this.transactAs(ctx?.caller ?? ITSELF, work);
  }
  /** The same, attributed to whoever is named. */
  transactAs<R extends Outcome<unknown, string, object>>(actor: Actor, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to an append-only table. Its key is always a new one, so a refusal is a defect here. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), `a row of ${table.name}`);

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Where a script stands, as its row has it. */
export type Standing = {
  readonly script: C.ScriptId;
  readonly begun: number;
  readonly newest: number;
  readonly inUse: number | null;
  readonly approved: boolean;
  readonly retired: boolean;
};
export const standing = (row: Row): Standing => ({
  script: String(row.script) as C.ScriptId,
  begun: Number(row.begun),
  newest: Number(row.newest),
  inUse: row.in_use === null ? null : Number(row.in_use),
  approved: Number(row.approved) === 1,
  retired: Number(row.retired) === 1,
});
/** The only way from a script's id, as somebody names it, to the script. */
export function standingOf(state: State, asked: string): Standing | null {
  const id = parseId(SCRIPT_ID, asked);
  if (!id.ok) return null;
  const [row] = state.rows(sql`SELECT * FROM ${STANDING} WHERE script = ${id.value}`);
  return row === undefined ? null : standing(row);
}
// canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
export const stateOf = ({ approved, retired, inUse }: Standing): C.ScriptState =>
  retired ? "retired" : inUse !== null ? "in_use" : approved ? "draft" : "awaiting";

/** The digest of one of Civicsmith's own scripts as this release ships it, or `null` where it ships none by that id. */
export const shipped = (state: State, wizard: string): Sha256Hex | null =>
  state.given.library().find((one) => one.wizard === wizard)?.digest ?? null;

/** What a version says; `null` where its text was removed for good. */
export function bodyOf(state: State, script: string, version: number): C.ScriptBody | null {
  const [row] = state.rows(sql`SELECT body FROM ${BODY} WHERE script = ${script} AND version = ${version}`);
  return row === undefined ? null : (JSON.parse(String(row.body)) as C.ScriptBody);
}
/** Whether a script has a version of that number, its text held or not. */
export const hasVersion = ({ newest }: Standing, version: number): boolean =>
  Number.isSafeInteger(version) && version >= 1 && version <= newest;
