// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request. Here too are the questions every act asks: who calls, what they see, and what another member may.
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, limitLetsIn, wholeRestriction } from "@civicsmith/kernel-record";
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
import type { HandOver } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("feed"), "the package's own name as an actor");

export class State {
  readonly given: C.FeedStart;
  /** By which a request is given to the assistant: kept as the member's route is registered, once at each start. */
  handOver: HandOver | null = null;
  constructor(given: C.FeedStart) {
    this.given = given;
  }
  /** The state that a handle is; anything else is a defect. */
  static of(feed: C.Feed): State {
    if (feed instanceof State) return feed;
    throw new TypeError("feed: a handle is made only by startFeed");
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
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret positions are sealed under, drawn where none is held: at the first start, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = this.drawn();
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  /** A name for a row, which tells its reader nothing. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes);
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only ever added to. */
export const addTo = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), "a row added");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- who may do what, and see what ----

/** Whether the call is a member's own signed-in session: ops admit the class, and the package judges the session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Whether the call sees a question or a document: held, and in its sight. Asked at every read, and never kept. */
export const seesBundle = (state: State, ctx: CallContext, id: string): boolean =>
  heldAndVisible(state.given.record, ctx, id as Id<string>).ok;
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Whether a member who isn't calling may see a question or a document that the call sees. A sight is only made of a
 *  call, so this reads what makes one: whoever joined a project the thing is limited to sees it. An administrator and
 *  the founder besides read each project that can be found by all, which opens that project's own work to them and
 *  nothing that is limited to it in confidence: which of the two a limit is, the record says. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function maySee(state: State, member: Actor, id: string): boolean {
  const { activeMember, joined, custody, hidden, record } = state.given;
  if (!activeMember(member)) return false;
  const limited = wholeRestriction(record, id as Id<string>);
  if (limited === null) return true;
  const { administrators, founder } = custody();
  const isCustodian = founder === member || administrators.includes(member);
  const own = limited.filter((project) => joined(project, member));
  const readsOnly = limited.filter((one) => isCustodian && !own.includes(one) && hidden(one)?.hidden === false);
  const sight = { projects: [...own, ...readsOnly], readsOnly, skeleton: [], administers: isCustodian };
  return limitLetsIn(record, sight, id as Id<string>, limited);
}

/** Whether the caller has joined a project, or owns it. An act asks for the position, never for the sight. */
export const isIn = (state: State, ctx: CallContext, project: string): boolean => {
  const position = state.given.position(ctx, project as Id<string>);
  return position === "joined" || position === "owner";
};

// ---- positions of a page ----

/** An opaque position of a list: what it is read on from, sealed for one caller, so that none can be made or moved. */
const markOf = (state: State, list: string, ctx: CallContext, where: string): string =>
  sha256(`${state.secret()}\n${list}\n${ctx.caller}\n${where}`).slice(0, 24);
export const positionAt = (state: State, list: string, ctx: CallContext, where: string): string =>
  `${markOf(state, list, ctx, where)}.${where}`;
export function whereOf(
  state: State,
  list: string,
  ctx: CallContext,
  position: string,
): Outcome<string, C.PositionMalformed> {
  const where = position.slice(25);
  return positionAt(state, list, ctx, where) === position ? accept(where) : refuse("position_malformed");
}
