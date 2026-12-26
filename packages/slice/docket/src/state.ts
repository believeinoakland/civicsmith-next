// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
import { type Jurisdiction, localDay } from "@civicsmith/found-civil-time";
import { governingZone } from "@civicsmith/found-jurisdictions";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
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
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor(PACKAGE_NAME), "the package's own name as an actor");

export class State {
  readonly given: C.DocketStart;
  stop: C.StopsPlacing | null = null;
  expunged: C.FilingExpunged | null = null;
  constructor(given: C.DocketStart) {
    this.given = given;
  }
  static of(handle: C.Docket | State): State {
    if (!(handle instanceof State)) throw new TypeError("docket: the handle was not made by startDocket");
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
  /** The transaction of a package above, as this one writes in it. */
  join(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  private kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret that positions and how a filing stood are sealed under. It is drawn as the docket starts, so that no
   *  read made in another's transaction has to open one. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES (${"secret"}, ${made})`);
      return accept(true);
    });
    return made;
  }

  /** The zone the team's days are counted in. */
  zone(): string {
    const { view }: Jurisdiction = this.given.jurisdiction();
    return governingZone(view.profiles, null) ?? "UTC";
  }
  /** The local day of an instant where the team is. */
  dayOf(instant: Instant): string {
    const day = localDay(instantAt(Date.parse(instant), "second"), this.zone());
    if (typeof day !== "string") throw new TypeError(`docket: ${instant} falls on no day (${day.refused})`);
    return day;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only added to. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), `a row of ${table.name}`);

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!inSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
export const inSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
