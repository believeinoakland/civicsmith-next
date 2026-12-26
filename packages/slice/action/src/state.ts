// The state, which the handle is: what the composition root gave, and the slots filled as it starts. It holds nothing read
// from storage, so nothing outlives a request. Here too is who may act on an action, and the team's own day.
import { localDay } from "@civicsmith/found-civil-time";
import type { CapabilityMissing, NotASession, PositionCode } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parseActor, type Row, read, run, type Statement, type Transaction, transact } from "@civicsmith/kernel-store";
import { actionOf, sightOf, writeAction } from "@civicsmith/slice-action-keeping";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./name.ts";
import { idsOf, isObject, must, type Refusal, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("action"), "the package's own name as an actor");
const OWN = Symbol("the state of slice/action");

export class State {
  readonly given: C.ActionStart;
  /** What tells which dates cite a law; `null` until the package that keeps the dates gives it. */
  lawCites: C.LawCites | null = null;
  /** What empties the copies that packages above hold of an action's words, by the package's name. */
  readonly copied = new Map<string, C.WordsCopied>();
  /** The handle: the hold by which kept actions are read, with this state beside, so that whatever takes the one takes the
   *  other. */
  readonly handle: C.Actions;
  constructor(given: C.ActionStart) {
    this.given = given;
    this.handle = Object.create(given.held, { [OWN]: { value: this } }) as C.Actions;
  }
  static of(handle: C.Actions): State {
    const state = (handle as { readonly [OWN]?: unknown })[OWN];
    if (!(state instanceof State)) throw new TypeError("action: the handle was not made by startActions");
    return state;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** A name that nothing else has. */
  drawn(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
}
/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

/** How an action stands that has not ended. */
export const UNDER_WAY: readonly C.ActionState[] = Object.freeze(["planned", "active", "awaiting"]);

// ---- who may act ----

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): Refusal<NotASession | CapabilityMissing> | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return refuse("not_a_session");
  return state.given.contribute(ctx) ? null : refuse("capability_missing");
}
/** Why a call may not work in a project from outside, `null` for none: it can't read it, or takes no part in it. That it
 *  is no member's session is told by `actRefused`, since a look over what an act would come to is no act. */
export function projectRefused(state: State, ctx: CallContext, project: string | null): Refusal<PositionCode> | null {
  if (project === null) return null;
  const at = gate(state.given.stances, ctx, project);
  if (!at.ok) return refuse(at.code, { items: idsOf(project) });
  const { acts } = at.value;
  return acts.may || acts.why === "not_a_session" ? null : refuse(acts.why, { items: idsOf(project) });
}
/** An action from outside as a call sees it whose act concerns it. One let in by a published case is told that they take no
 *  part in the project, as everybody is who may read it and not act. */
// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export function actionSeen(
  state: State,
  ctx: CallContext,
  action: string,
): Outcome<C.ActionHeld, C.ActionUnknown | PositionCode, OffendingItems> {
  const held = actionOf(state.handle, ctx, action);
  if (!held.ok) return refuse(held.code, { items: idsOf(action) });
  const refused = sightOf(state.handle, ctx, action) === "sees" ? null : projectRefused(state, ctx, held.value.project);
  return refused ?? held;
}
/** The action a member's act is on, judged whole: their session, that they contribute, and that they see it and take
 *  part. Asked in the transaction that writes. */
export function acting(
  state: State,
  ctx: CallContext,
  action: string,
): Outcome<C.ActionHeld, NotASession | CapabilityMissing | C.ActionUnknown | PositionCode, OffendingItems> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refused;
  const held = actionSeen(state, ctx, action);
  return held.ok ? (projectRefused(state, ctx, held.value.project) ?? held) : held;
}

type Codes = Extract<ReturnType<typeof writeAction>, { readonly ok: false }>["code"];
/** Writes to an action by the one way there is, and refuses by the codes named: any other that `writeAction` has is of
 *  another kind of write, and a defect here. */
export function writes<K extends Codes>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  action: C.ActionId,
  write: Parameters<typeof writeAction>[4],
  may: readonly K[],
): Outcome<
  { readonly action: C.ActionHeld; readonly act: C.ActionActId; readonly entry: C.EntryId | null },
  K,
  OffendingItems
> {
  const done = writeAction(state.given.writing, tx, ctx, action, write);
  if (done.ok) return done;
  if (!(may as readonly string[]).includes(done.code))
    throw new TypeError(`action: a write of ${write.write} was refused (${done.code})`);
  // The words of a code it tells are this package's, whoever's op hands the refusal on.
  const facts = done.facts?.map((fact) =>
    "code" in fact && fact.owner === undefined ? { ...fact, owner: PACKAGE_NAME } : fact,
  );
  return { ...done, ...(facts === undefined ? {} : { facts }) } as Refusal<K>;
}

// ---- the team's day ----

/** Today in the team's zone. Where its profiles state none, or don't agree, the first and the last day it can be anywhere,
 *  so that no day is refused as past or to come that may not be. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
export function today(state: State): { readonly first: string; readonly last: string; readonly zone: string | null } {
  const { time_zone } = state.given.jurisdiction().view;
  const zone = isObject(time_zone) && typeof time_zone.value === "string" ? time_zone.value : null;
  const now = instantAt(state.given.clock.now(), "second");
  const dayIn = (named: string): string => {
    const day = localDay(now, named);
    if (typeof day !== "string") throw new TypeError(`action: no day in ${named} (${day.refused})`);
    return day;
  };
  return { first: dayIn(zone ?? "Etc/GMT+12"), last: dayIn(zone ?? "Etc/GMT-14"), zone };
}
