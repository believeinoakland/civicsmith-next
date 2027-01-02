// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing outlives
// a request. Here too are how an act writes its row, and who may make a member's act.
import type { NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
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
import { PRODUCED_BY } from "./declare.ts";
import type { Did } from "./states.ts";
import { DEED, KEPT } from "./tables.ts";
import { must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("held-copies"), "the package's own name as an actor");

export class State {
  readonly given: C.HeldCopiesStart;
  constructor(given: C.HeldCopiesStart) {
    this.given = given;
  }
  static of(handle: C.HeldCopies | State): State {
    if (!(handle instanceof State)) throw new TypeError("held-copies: the handle was not made by startHeldCopies");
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
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** Since when this is a copy put back, or `null`. */
  putBackAt(): Instant | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = 'put-back'`);
    return row === undefined ? null : (String(row.value) as Instant);
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only added to. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), "a row");

/** An act's id, which tells nothing. */
export function drawnAct(state: State): string {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  return `held-copies.${[...bytes].map((one) => one.toString(16).padStart(2, "0")).join("")}`;
}
/** Writes one act on a taking, and answers its id: from when on copies are taken stands with an agreement, which part it
 *  was with a download, and with each from the agreement on whether every member was told. */
export function deed(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly taking: string; readonly hold: string },
  did: Did,
  {
    from = null,
    part = null,
    forTeam = false,
  }: { readonly from?: Instant | null; readonly part?: number | null; readonly forTeam?: boolean } = {},
): string {
  const act = drawnAct(state);
  const { taking, hold } = of;
  add(tx, DEED, {
    ...{ act, taking, hold, did },
    ...{ by_actor: ctx.caller, at: state.instant(), from_at: from, part, for_team: forTeam ? 1 : 0 },
  });
  return act;
}

/** Why a call may not make a member's act, nor read one: there is a session, and nobody is away. */
// canon:6yerxn — A member takes every act that commits the team
export const sessionRefused = (ctx: CallContext): NotASession | null =>
  ctx.class !== "interface" || ctx.session === null || ctx.away ? "not_a_session" : null;
