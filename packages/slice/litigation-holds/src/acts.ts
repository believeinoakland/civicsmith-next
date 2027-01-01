// What members do with holds. An act reads, waits for nothing, and in one transaction judges what it rests on and writes.

import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import { placeOf } from "@civicsmith/slice-action";
import { filingFor } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { clear } from "./clearing.ts";
import { type ArgsOf, HOLD_ID } from "./declare.ts";
import { type HeldHold, holdsHeld, idOf, type Origin } from "./held.ts";
import { holdFor, holdShown, onAllowed, pressureFor } from "./sight.ts";
import { add, deed, runIn, type State, sessionRefused } from "./state.ts";
import { CLEARING, HOLD } from "./tables.ts";
import { concerning, dayPast, heldBy, worded } from "./texts.ts";
import { threatReads } from "./threats.ts";
import { disputeGiven, namesGiven, tells } from "./told.ts";
import { accept, must, refuse } from "./values.ts";

/** What of the four things was named, for a member who may do this with it, or the code by which it isn't there. */
export function onFor(
  state: State,
  ctx: CallContext,
  asked: C.HoldOnAsked,
  doing: "look" | "act",
): Outcome<{ readonly on: C.HoldOn; readonly project: Id<string> | null }, OnUnknown, OffendingItems> {
  const { given } = state;
  const found = (on: C.HoldOn | null, project: Id<string> | null, unknown: OnUnknown, id: string) =>
    on !== null && onAllowed(state, ctx, on, doing) ? accept({ on, project }) : refuse(unknown, concerning(id));
  if ("action" in asked || "entry" in asked) {
    const id = "action" in asked ? asked.action : asked.entry;
    const at = placeOf(given.actions, id as Id<string>);
    // The one names no entry's action, nor the other an action for its entry.
    if ("action" in asked)
      return found(at?.action === id ? { action: at.action } : null, at?.project ?? null, "action_unknown", id);
    const on = at === null || at.action === id ? null : { entry: id as never, action: at.action };
    return found(on, at?.project ?? null, "entry_unknown", id);
  }
  if ("case" in asked) {
    const of = given.cases(ctx, asked.project, asked.case);
    return found(
      of === null ? null : { case: of.case, project: of.project },
      of?.project ?? null,
      "case_unknown",
      asked.case,
    );
  }
  const project = asked.project as Id<string>;
  return found(given.owners(project) === null ? null : { project }, project, "project_absent", project);
}
type OnUnknown = "action_unknown" | "entry_unknown" | "case_unknown" | "project_absent";

/** The columns by which a hold keeps what it is on, and what prompted it. */
const placedOn = (on: C.HoldOn) => {
  if ("entry" in on) return { on_is: "entry", on_id: on.entry, on_action: on.action };
  if ("action" in on) return { on_is: "action", on_id: on.action, on_action: null };
  if ("case" in on) return { on_is: "case", on_id: on.case, on_action: null };
  return { on_is: "project", on_id: on.project, on_action: null };
};
const promptedBy = (from: Origin | null) => {
  if (from === null) return { from_is: null, from_id: null, from_in: null };
  if ("entry" in from) return { from_is: "entry", from_id: from.entry, from_in: from.action };
  if ("filing" in from) return { from_is: "filing", from_id: from.filing, from_in: from.case };
  return { from_is: "pressure", from_id: from.pressure, from_in: null };
};
export const heldNow = (state: State, hold: string): HeldHold =>
  holdsHeld(state, { hold })[0] ?? must({ ok: false, code: "hold_not_found" }, "a hold just written");

export async function placeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.placeHold>) {
  return state.transact(ctx, (tx) => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const of = onFor(state, ctx, args.on, "act");
    if (!of.ok) return of;
    const from = args.from === null ? null : pressureFor(state, ctx, args.from, "act");
    // canon:7vkb7r — Litigation hold
    if (args.from !== null && (from === null || from.mark === null))
      return refuse("pressure_unknown", concerning(idOf(args.from)));
    const why = worded(args.why, "why");
    if (!why.ok) return why;
    const dispute = disputeGiven(args.dispute);
    if (!dispute.ok) return dispute;
    const named = namesGiven(state, args.tell);
    if (!named.ok) return named;
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const hold: C.LitigationHoldId = must(allocateId(tx, HOLD_ID, year, null), "a hold's id");
    const origin = from?.origin ?? null;
    add(tx, HOLD, {
      thing: hold,
      project: of.value.project,
      ...placedOn(of.value.on),
      ...promptedBy(origin),
      from_document: origin !== null && "filing" in origin ? restsOn(state, origin.filing) : null,
    });
    const act = deed(state, tx, ctx.caller, hold, "placed", {}, { why: why.value, dispute: dispute.value });
    tells(state, tx, hold, act, named.value);
    return accept({ hold: holdShown(state, ctx, heldNow(state, hold)) });
  });
}
/** The document a filing rests on now, asked for no caller. */
const restsOn = (state: State, filing: string): string | null => {
  const now = filingFor(state.given.docket, state.given.whole(), filing);
  return now.ok ? now.value.document : null;
};

/** A hold that a member may act on and that stands, or why it isn't one. */
export function standing(state: State, ctx: CallContext, id: string) {
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  const hold = holdFor(state, ctx, id, "act");
  if (hold === null) return refuse("hold_not_found", concerning(id));
  return hold.released === null ? accept(hold) : refuse("hold_released", concerning(id));
}

/** The release is a commit of its own, with what it leaves to do: what was kept for it is in other scopes, which no
 *  commit joins, and goes right after, here or by `action-holds` where a stop came between. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function releaseRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.releaseLitigationHold>) {
  const done = state.transact(ctx, (tx) => {
    const one = standing(state, ctx, args.hold);
    if (!one.ok) return one;
    const why = worded(args.why, "why");
    if (!why.ok) return why;
    const { hold, on } = one.value;
    deed(state, tx, ctx.caller, hold, "released", {}, { why: why.value });
    if ("project" in on) owe(tx, hold, on.project);
    return accept({ hold: holdShown(state, ctx, heldNow(state, hold)) });
  });
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  clear(state, done.value.hold.hold);
  return done;
}
const owe = (tx: Transaction, hold: string, project: string): void =>
  void runIn(tx, sql`INSERT INTO ${CLEARING} (hold, project) VALUES (${hold}, ${project})`);

export async function noHoldRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.sayNoHoldNeeded>) {
  return state.transact(ctx, (tx) => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const threat = idOf(args.from);
    const pressure = pressureFor(state, ctx, args.from, "act");
    if (pressure === null || pressure.mark === null) return refuse("pressure_unknown", concerning(threat));
    if (pressure.mark.kind !== "legal" || threatReads(state, ctx, threat) === "stands")
      return refuse("no_hold_to_decline", concerning(threat));
    const why = worded(args.why, "why");
    if (!why.ok) return why;
    deed(state, tx, ctx.caller, threat, "not_needed", {}, { why: why.value });
    return accept({ said: true as const });
  });
}

// canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
export async function noticeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.recordHoldNotice>) {
  return state.transact(ctx, (tx) => {
    const one = standing(state, ctx, args.hold);
    if (!one.ok) return one;
    const on = dayPast(state, args.on);
    if (!on.ok) return on;
    const held = heldBy(state, ctx, args.held);
    if (!held.ok) return held;
    const { document, account } = held.value;
    const { hold } = one.value;
    deed(state, tx, ctx.caller, hold, "notice", { on_day: on.value, document }, account === null ? {} : { account });
    return accept({ hold: holdShown(state, ctx, heldNow(state, hold)) });
  });
}
