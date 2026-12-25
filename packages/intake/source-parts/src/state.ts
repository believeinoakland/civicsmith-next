// The state, which the handle is: what the composition root gave, and the owners registered at startup. It holds nothing
// read from storage, so nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type OwnerLocked,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { accept, defect, must } from "./values.ts";

/** Who a write is attributed to that no member makes. */
const ITSELF = must(parseActor("source-parts"), "the package's own name as an actor");

export class State {
  readonly given: C.SourcePartsStart;
  readonly owners: OwnerLocked<CallContext>[] = [];
  /** How many calls are arming the alarm for what the owners' consumers owe (`opening.ts`). */
  waking = 0;
  constructor(given: C.SourcePartsStart) {
    this.given = given;
  }
  static of(handle: C.SourceParts | State): State {
    if (!(handle instanceof State)) throw defect("the handle was not made by startSourceParts");
    return handle;
  }

  /** Whether a call is made by somebody on the team, in a session of their own. */
  isSession(ctx: CallContext): boolean {
    return ctx.class === "interface" && ctx.session !== null && !ctx.away && this.given.activeMember(ctx.caller);
  }
  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  attempt<T, K extends string>(ctx: CallContext | null, work: (tx: Transaction) => Outcome<T, K>): Outcome<T, K> {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work);
  }
  /** Runs the work as one transaction of the package's own, which nothing refuses. */
  write<T>(work: (tx: Transaction) => T): T {
    return must(
      this.attempt(null, (tx) => accept(work(tx))),
      "a transaction",
    );
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
