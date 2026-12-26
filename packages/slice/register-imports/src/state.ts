// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request. Here stand once each what a call may see, who may act, and why something
// doesn't run.
import type { Service } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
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
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { InterestTurns } from "@civicsmith/slice-follow-readings";
import type { WatchEnd } from "@civicsmith/slice-operations";
import { REGISTERS_WAIT } from "@civicsmith/slice-register-list";
import type { RowFilter } from "@civicsmith/slice-registers";
import { fetchingPause, type ProjectUnknown } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { IMPORT, KEPT, PLAN_MAKER } from "./tables.ts";
import { accept, must, orNothing, parsed, refuse, textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("register-imports"), "the package's own name as an actor");

export class State {
  readonly given: C.RegisterImportsStart;
  facts: C.ProjectFactsReader | null = null;
  turns: InterestTurns | null = null;
  /** The outside services declared to fetch, each once for as long as the program runs. */
  readonly services = new Map<string, Service>();
  /** Whether the assisted part has yet to come: the one place here that asks it, which a test may set. */
  assistedWaits = REGISTERS_WAIT.assisted !== null;
  constructor(given: C.RegisterImportsStart) {
    this.given = given;
  }
  static of(handle: C.RegisterImports | State): State {
    if (!(handle instanceof State)) {
      throw new TypeError("register imports: the handle was not made by startRegisterImports");
    }
    return handle;
  }
  instant(after = 0): Instant {
    return instantAt(this.given.clock.now() + after, "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** This package's own hand in a transaction that another's has open. */
  joined(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
  }
  /** Something nobody can guess, in as many hexadecimal digits as asked, 64 at most. */
  drawn(digits: number): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, digits);
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
}

export const keepIn = (tx: Transaction, name: string, value: string): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

// ---- who may see what, and do what ----

/** Whether a call sees what is a project's, `null` for the team's: the one answer for an import, an alert and all that is
 *  told of them. */
// canon:m3nb22 — A count is a disclosure
export const sees = (ctx: CallContext, project: string | null): boolean =>
  project === null || ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** An import as it is held. */
export type Standing = {
  readonly import: C.ImportId;
  readonly register: C.RegisterImport["register"];
  readonly parts: readonly string[] | null;
  readonly filter: RowFilter;
  readonly project: string | null;
  readonly behind: Actor;
  readonly since: Instant;
  readonly watched: boolean;
  readonly whyNot: C.NotWatched | null;
  readonly until: WatchEnd | null;
};
export const standingFrom = (row: Row): Standing => ({
  import: String(row.import) as C.ImportId,
  register: String(row.register) as Standing["register"],
  parts: orNothing(row.parts),
  filter: parsed(row.filter),
  project: textOrNull(row.project),
  behind: String(row.behind) as Actor,
  since: String(row.since) as Instant,
  watched: Number(row.watched) === 1,
  whyNot: textOrNull(row.why_not) as Standing["whyNot"],
  until: orNothing(row.until),
});
export function importHeld(state: State, asked: string): Standing | null {
  const [row] = state.rows(sql`SELECT * FROM ${IMPORT} WHERE import = ${asked}`);
  return row === undefined ? null : standingFrom(row);
}
/** The only way to an import for a call: one it may not see is not there for it. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function importSeen(state: State, ctx: CallContext, asked: string): Standing | null {
  const held = importHeld(state, asked);
  return held !== null && sees(ctx, held.project) ? held : null;
}
/** Whose act a plan was, `null` for no plan there ever was. */
export function makerOf(state: State, plan: string): Actor | null {
  const [row] = state.rows(sql`SELECT maker FROM ${PLAN_MAKER} WHERE plan = ${plan}`);
  return row === undefined ? null : (String(row.maker) as Actor);
}
/** Whether a call is of the member whose act a plan was: nobody else is ever told of one. */
// canon:m3nb22 — A count is a disclosure
export const isMaker = (state: State, ctx: CallContext, plan: string): boolean =>
  ctx.class === "interface" && !ctx.away && makerOf(state, plan) === ctx.caller;

export const inSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;
/** Why a call may not act for a project, `null` for the team: ops admit the class, and here the session, the capability
 *  and the caller's own position are judged. Seeing a project never lets anyone act in it. */
// canon:9vkpjy — Every act on a project checks the actor's own position
export function mayAct(
  state: State,
  ctx: CallContext,
  project: string | null,
): Outcome<true, NotASession | CapabilityMissing | ProjectUnknown | NotJoined> {
  if (!inSession(ctx)) return refuse("not_a_session");
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  if (project === null) return accept(true);
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return refuse("project_unknown");
  return position === "joined" || position === "owner" ? accept(true) : refuse("not_joined");
}

/** Why something begun as a member doesn't run now: whoever stands behind it left; its project is no longer active; or,
 *  of what nobody asks for there and then, unattended fetching is paused, or that can't be told. */
// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export function running(
  state: State,
  thing: { readonly by: Actor; readonly project: string | null; readonly unattended: boolean },
): readonly ("member_gone" | "project_deactivated" | "fetching_paused" | "pause_unread")[] {
  const why: ("member_gone" | "project_deactivated" | "fetching_paused" | "pause_unread")[] = [];
  if (state.given.activeMember(thing.by) !== true) why.push("member_gone");
  if (thing.project !== null && !state.given.activeProject(thing.project as Id<string>))
    why.push("project_deactivated");
  if (thing.unattended) {
    const pause = fetchingPause(state.given.acts);
    if (!pause.ok) why.push("pause_unread");
    else if (pause.value !== null) why.push("fetching_paused");
  }
  return why;
}
