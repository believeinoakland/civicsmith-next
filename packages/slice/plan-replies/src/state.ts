// The state, which the handle is: what the composition root gave, and the one slot, filled at startup. It holds nothing
// read from storage, so nothing outlives a request.
//
// Each fact has one place that answers it:
//
// | Fact | Answered by |
// |---|---|
// | whether the call sees a plan, and may act on it | `planSeen`, which asks `planAt` of `slice/plans` |
// | whether a member may ask for options, by hand or by a reply | `mayAsk`; `askRun` only tells why not |
// | how a proposal stands | the column `stands` of `PROPOSAL`, moved by `decide` alone, along `HELD` |
// | what a proposal states | `WORDS` while no option was made of it; from then on `adoptedProposal` of `slice/plans` |
// | what a proposal names, by which it is seen | the column `names` of `PROPOSAL`, written as it is sent |
// | whether the call is told of a proposal, and what of it | `tellingTo` of `free-words.ts` |
// | whether it is the machine's, from which run, under which instructions | `PROPOSAL`, written as it is sent |
// | what a reply came to for a plan | the column `came` of `REPLY`, moved by `cameTo` alone, along `CAME_TO` |
// | whether a run is going, and what starts one | `ReplyRuns`, asked each time |
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { SetAside } from "@civicsmith/kernel-work";
import { type OptionProposal, type PlanAt, planAt } from "@civicsmith/slice-plans";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT, PROPOSAL, REPLY, WORDS } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("plan-replies"), "the package's own name as an actor");

export class State {
  readonly given: C.PlanRepliesStart;
  runs: C.ReplyRuns | null = null;
  constructor(given: C.PlanRepliesStart) {
    this.given = given;
  }
  static of(handle: C.PlanReplies | State): State {
    if (!(handle instanceof State)) throw new TypeError("plan-replies: the handle was not made by startPlanReplies");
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
  /** The secret that positions are sealed under, drawn the first time one is made or read, and so anew in a copy put back. */
  secret(): string {
    const [held] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${"secret"}`);
    if (held !== undefined) return String(held.value);
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES (${"secret"}, ${made})`);
      return accept(true);
    });
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

// ---- a plan ----

/** The only way to a plan for a call: one it may not see is not there for it. */
export function planSeen(state: State, ctx: CallContext, plan: string): PlanAt | null {
  const at = planAt(state.given.plans, ctx, plan);
  return at.ok ? at.value : null;
}
/** Whether the caller may ask for options here: by hand of any plan that isn't closed, by a reply of an open one alone. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
export const mayAsk = ({ state, acts }: PlanAt, by: "hand" | "reply"): boolean =>
  acts.may && (by === "hand" ? state !== "closed" : state === "open");

// ---- a proposal ----

/** How a proposal stands, what moves it, and what it comes to. What isn't here can't happen. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const HELD = {
  held: { adopted: "adopted", set_aside: "set_aside" },
  adopted: {},
  set_aside: { adopted: "adopted" },
} as const satisfies Record<string, Partial<Record<"adopted" | "set_aside", string>>>;
export type Stands = keyof typeof HELD;

export type Held = {
  readonly n: number;
  readonly proposal: string;
  readonly plan: string;
  readonly stands: Stands;
  /** What it states, `null` once that was expunged, or once an option was made of it. */
  readonly states: OptionProposal | null;
  /** What it names, with none of its words: it stays once those are gone, so that who could not see it still can't. */
  readonly names: OptionProposal;
  readonly option: string | null;
  /** Who set it aside, when and why, and who adopted it since and when; each `null` where nobody did. */
  readonly aside: SetAside | null;
  readonly taken: Omit<SetAside, "reason"> | null;
  readonly run: string | null;
  readonly instructions: readonly string[] | null;
  readonly machine: boolean;
  readonly by: string;
  readonly at: string;
};
const becameOf = (row: Row): Pick<Held, "aside" | "taken"> => {
  const decided = { by: String(row.decided_by) as Actor, at: String(row.decided_at) as Instant };
  const reason = textOrNull(row.reason);
  if (row.stands === "set_aside") return { aside: { ...decided, reason }, taken: null };
  if (row.aside_by === null) return { aside: null, taken: null };
  return { aside: { by: String(row.aside_by) as Actor, at: String(row.aside_at) as Instant, reason }, taken: decided };
};
const heldFrom = (row: Row): Held => {
  const [states, instructions] = [textOrNull(row.states), textOrNull(row.instructions)];
  return {
    n: Number(row.n),
    proposal: String(row.proposal),
    plan: String(row.plan),
    stands: String(row.stands) as Stands,
    states: states === null ? null : (JSON.parse(states) as OptionProposal),
    names: JSON.parse(String(row.names)) as OptionProposal,
    option: textOrNull(row.option),
    ...becameOf(row),
    run: textOrNull(row.run),
    instructions: instructions === null ? null : (JSON.parse(instructions) as readonly string[]),
    machine: Number(row.machine) === 1,
    by: String(row.by_actor),
    at: String(row.at),
  };
};
/** The proposals of a plan, in the order sent, whatever the call may see. */
export const proposalsOf = (state: State, plan: string): readonly Held[] =>
  state
    .rows(
      sql`SELECT p.*, w.states, w.reason FROM ${PROPOSAL} p LEFT JOIN ${WORDS} w ON w.proposal = p.proposal WHERE p.plan = ${plan} ORDER BY p.n`,
    )
    .map(heldFrom);
export function proposalOf(state: State, proposal: string): Held | null {
  const [row] = state.rows(
    sql`SELECT p.*, w.states, w.reason FROM ${PROPOSAL} p LEFT JOIN ${WORDS} w ON w.proposal = p.proposal WHERE p.proposal = ${proposal}`,
  );
  return row === undefined ? null : heldFrom(row);
}

/** Decides a proposal. An option made of it holds its words from this commit on, so none stay here but why it had been
 *  set aside. */
export function decide(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { proposal, plan, stands }: Held,
  to: { readonly adopted: string } | { readonly reason: string | null },
): Instant {
  const at = state.instant();
  const moves: Partial<Record<"adopted" | "set_aside", string>> = HELD[stands];
  const next = "adopted" in to ? moves.adopted : moves.set_aside;
  if (next === undefined) throw new TypeError("plan-replies: a proposal that stands so isn't decided");
  const option = "adopted" in to ? to.adopted : null;
  runIn(
    tx,
    sql`UPDATE ${PROPOSAL} SET aside_by = iif(stands = 'set_aside', decided_by, NULL), aside_at = iif(stands = 'set_aside', decided_at, NULL), stands = ${next}, option = ${option}, decided_by = ${ctx.caller}, decided_at = ${at} WHERE proposal = ${proposal}`,
  );
  if ("adopted" in to) {
    runIn(tx, sql`UPDATE ${WORDS} SET states = NULL WHERE proposal = ${proposal}`);
    runIn(tx, sql`DELETE FROM ${WORDS} WHERE proposal = ${proposal} AND reason IS NULL`);
  } else if (to.reason !== null)
    runIn(
      tx,
      sql`INSERT INTO ${WORDS} (proposal, plan, states, reason) VALUES (${proposal}, ${plan}, ${null}, ${to.reason}) ON CONFLICT (proposal) DO UPDATE SET reason = excluded.reason`,
    );
  return at;
}

// ---- what a reply came to ----

/** What a reply came to for one plan. The rows of all the plans it reaches are written at once, each with its request's
 *  id, before anything is waited for; a stop, or a fault, before anything was answered of one leaves it at `asking`,
 *  which reads as cut short. A plan that closed or was paused before its turn has its row taken away. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const CAME_TO = {
  asking: { not_asked: "not_asked", run: "run", refused: "refused" },
  not_asked: {},
  run: {},
  refused: {},
} as const satisfies Record<string, Partial<Record<"not_asked" | "run" | "refused", string>>>;
export type Came = keyof typeof CAME_TO;

export type CameTo = {
  readonly plan: string;
  readonly came: Came;
  readonly request: string | null;
  readonly run: string | null;
  readonly code: string | null;
};
/** What a reply came to, for the member who recorded it, in the order the plans were taken. */
export const cameOf = (state: State, ctx: CallContext, entry: string): readonly CameTo[] =>
  state.rows(sql`SELECT * FROM ${REPLY} WHERE entry = ${entry} AND by_actor = ${ctx.caller} ORDER BY n`).map((row) => ({
    plan: String(row.plan),
    came: String(row.came) as Came,
    request: textOrNull(row.request),
    run: textOrNull(row.run),
    code: textOrNull(row.code),
  }));
/** Whether a run was started for a plan as a reply was recorded, whoever recorded it. */
export const runStarted = (state: State, entry: string, plan: string): boolean =>
  state.rows(sql`SELECT n FROM ${REPLY} WHERE entry = ${entry} AND plan = ${plan} AND came = ${"run"}`).length > 0;

type Answered = {
  readonly came: Exclude<Came, "asking">;
  readonly request: string | null;
  readonly run: string | null;
  readonly code: string | null;
};
/** Moves the row of one reply and one plan from `asking` to what was answered. */
export function cameTo(state: State, ctx: CallContext, entry: string, plan: string, to: Answered): void {
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${REPLY} SET came = ${CAME_TO.asking[to.came]}, request = ${to.request}, run = ${to.run}, code = ${to.code} WHERE entry = ${entry} AND plan = ${plan} AND came = ${"asking"}`,
    );
    return accept(true);
  });
}

/** Writes a row for each plan that a reply reaches, in the order they are taken, in one commit. */
export function asking(
  state: State,
  ctx: CallContext,
  entry: string,
  reached: readonly { readonly plan: string; readonly id: string }[],
): void {
  state.transact(ctx, (tx) => {
    for (const { plan, id } of reached)
      runIn(
        tx,
        sql`INSERT INTO ${REPLY} (entry, plan, by_actor, at, came, request, run, code) VALUES (${entry}, ${plan}, ${ctx.caller}, ${state.instant()}, ${"asking"}, ${id}, ${null}, ${null})`,
      );
    return accept(true);
  });
}
/** Takes away the row of a plan passed over after all, for which nothing was asked. */
export function passedOver(state: State, ctx: CallContext, entry: string, plan: string): void {
  state.transact(ctx, (tx) => {
    runIn(tx, sql`DELETE FROM ${REPLY} WHERE entry = ${entry} AND plan = ${plan} AND came = ${"asking"}`);
    return accept(true);
  });
}

// ---- positions of a page ----

/** An opaque position: where the last thing answered stands, sealed for the list it was given of. It holds nothing that
 *  the call may not see. */
export function positionAt(state: State, list: string, place: string): string {
  const mark = sha256(`${state.secret()}\n${list}\n${place}`).slice(0, 24);
  return `${mark}.${encodeURIComponent(place)}`;
}
export function placeAfter(state: State, list: string, position: string): string | null {
  // The place has dots of its own, so only the first one parts it from its seal.
  const dot = position.indexOf(".");
  if (dot === -1) return null;
  let place: string;
  try {
    place = decodeURIComponent(position.slice(dot + 1));
  } catch {
    return null;
  }
  return positionAt(state, list, place) === position ? place : null;
}
