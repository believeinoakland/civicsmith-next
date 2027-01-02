// What members do with a taking, and what they read of it. An act waits for what only waiting answers, and then judges
// all of it in the transaction that writes.
import { dayRange, localDay } from "@civicsmith/found-civil-time";
import { partLocks } from "@civicsmith/found-part-locks";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, sql } from "@civicsmith/kernel-store";
import { sightOf } from "@civicsmith/slice-action";
import { holdDispute, type LitigationHold } from "@civicsmith/slice-litigation-holds";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { type ArgsOf, TAKING_ID } from "./declare.ts";
import { factsOf, hasPart, holdSeen, shown, shownNow, takingFor } from "./sight.ts";
import { add, deed, runIn, type State, sessionRefused } from "./state.ts";
import { type Facts, goesOn, type Held, isTeamTold, mayStop, standsNow, takingsHeld } from "./states.ts";
import { LOCK, REASON, TAKING } from "./tables.ts";
import { accept, lineOf, must, refuse } from "./values.ts";

const REASON_MAX = 500;

const heldNow = (state: State, taking: string): Held =>
  takingsHeld(state, { taking })[0] ?? must({ ok: false, code: "taking_unknown" }, "a taking just written");

/** What is so of a taking just asked for, and is asked by nobody of one to be stopped. */
const UNASKED: Facts = { askerSeesIt: true, isReleased: false };

// ---- asking ----

/** Who was told what the dispute is about, and which of them, and of whoever placed the hold, see it now. */
type Askers = { readonly told: readonly Actor[]; readonly seeing: ReadonlySet<Actor> };
async function askersOf(state: State, ctx: CallContext, { hold, by }: LitigationHold): Promise<Askers | null> {
  const dispute = await call(state.given.ops, ctx, holdDispute, { hold });
  if (!dispute.ok) return null;
  const told = dispute.value.told.map(({ member }) => member);
  const active = [...new Set([by, ...told])].filter((member) => state.given.activeMember(member));
  const seen = await Promise.all(active.map((member) => state.given.holdFor(member, hold)));
  return { told, seeing: new Set(active.filter((_, at) => seen[at] !== null)) };
}
/** Whether a call may act on what a hold is on, and isn't let in only to look. Whoever sees a case may hold it. */
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export function mayAct(state: State, ctx: CallContext, { on }: LitigationHold): boolean {
  if ("case" in on) return true;
  if ("action" in on) return sightOf(state.given.actions, ctx, "entry" in on ? on.entry : on.action) === "sees";
  const into = gate(state.given.stances, ctx, on.project);
  return into.ok && into.value.reads !== "opened";
}
/** Why a member who sees the hold may not ask, or `null`: the table "who may ask" of the contract. */
function askRefused(
  state: State,
  ctx: CallContext,
  hold: LitigationHold,
  { told, seeing }: Askers,
): C.TakesTwo | C.NotYoursToAsk | null {
  const { administrators } = state.given.custody();
  const isLeftAnother = (than: Actor) => administrators.some((one) => one !== than);
  if (!isLeftAnother(ctx.caller)) return "takes_two";
  const canAsk = (one: Actor) => state.given.activeMember(one) && seeing.has(one) && isLeftAnother(one);
  const placer = [hold.by].filter(canAsk);
  const first = placer.length > 0 ? placer : told.filter(canAsk);
  const isTheirs = first.length > 0 ? first.includes(ctx.caller) : mayAct(state, ctx, hold);
  return isTheirs ? null : "not_yours_to_ask";
}

export async function askRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.askForLockedCopies>) {
  const judge = () => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const hold = holdSeen(state, ctx, args.hold);
    if (hold === null) return refuse("hold_not_found");
    return hold.released === null ? accept(hold) : refuse("hold_released");
  };
  const first = judge();
  if (!first.ok) return first;
  const askers = await askersOf(state, ctx, first.value);
  if (askers === null) return refuse("hold_not_found");
  const [before] = takingsHeld(state, { hold: first.value.hold });
  const facts = before === undefined ? null : await factsOf(state, before);
  return state.transact(ctx, (tx) => {
    const one = judge();
    if (!one.ok) return one;
    const hold = one.value;
    const refused = askRefused(state, ctx, hold, askers);
    if (refused !== null) return refuse(refused);
    const [last] = takingsHeld(state, { hold: hold.hold });
    // One asked for while this waited is under way, whatever the one before it came to.
    if (last !== undefined)
      if (facts === null || last.taking !== before?.taking || goesOn(standsNow(state, last, facts).stands))
        return refuse("taking_under_way");
    const reason = lineOf(args.reason, REASON_MAX);
    if (reason === null) return refuse("text_malformed");
    const year = new Date(state.given.clock.now()).getUTCFullYear();
    const taking = must(allocateId(tx, TAKING_ID, year, null), "a taking's id");
    const of = { taking, hold: hold.hold };
    add(tx, TAKING, { ...of, placed_by: hold.by, placed_at: hold.at });
    add(tx, REASON, { ...of, words: reason });
    deed(state, tx, ctx, of, "asked");
    return accept({ taking: shown(state, ctx, heldNow(state, taking), UNASKED) });
  });
}

// ---- agreeing ----

/** The zone that days are in, and what it is an instant's day is there. */
export const zoneOf = (state: State): string => state.given.zone() ?? "UTC";
export function dayOf(state: State, at: Instant): string {
  const day = localDay(instantAt(Date.parse(at), "second"), zoneOf(state));
  if (typeof day !== "string") throw new TypeError(`held-copies: a day can't be told (${day.refused})`);
  return day;
}
/** From when on copies are taken: the beginning of the day that the hold was placed, or, where this is a copy put back
 *  since, from then, as none of those before came along. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
function takenFrom(state: State, placedAt: Instant): Instant {
  const day = dayOf(state, placedAt);
  const whole = dayRange(day, day, zoneOf(state), instantAt(state.given.clock.now(), "second"));
  if (!("start" in whole)) throw new TypeError("held-copies: a day's beginning can't be told");
  const putBack = state.putBackAt();
  const from = Date.parse(whole.start);
  return instantAt(putBack === null ? from : Math.max(from, Date.parse(putBack)), "millisecond");
}

// canon:y830vm — An administrator's powers beyond membership, and nothing else
export async function agreeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.agreeToLockedCopies>) {
  /** Who is no administrator is told that before anything of the id. */
  const judge = () => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    if (!ctx.sight.administers || !state.given.custody().administrators.includes(ctx.caller))
      return refuse("not_an_administrator");
    const held = takingFor(state, ctx, args.taking);
    return held === null ? refuse("taking_unknown") : accept(held);
  };
  const first = judge();
  if (!first.ok) return first;
  const facts = await factsOf(state, first.value);
  return state.transact(ctx, (tx) => {
    const one = judge();
    if (!one.ok) return one;
    const held = one.value;
    const { stands } = standsNow(state, held, facts);
    if (!goesOn(stands)) return refuse("taking_over");
    if (stands !== "asked") return refuse("already_agreed");
    if (held.asked.by === ctx.caller) return refuse("your_own_asking");
    const lock = partLocks(state.given.randomness).lockOf(args.lock);
    if (lock === null) return refuse("part_lock_malformed");
    const { taking, hold } = held;
    runIn(tx, sql`INSERT INTO ${LOCK} (taking, hold, lock) VALUES (${taking}, ${hold}, ${lock})`);
    const forTeam = isTeamTold(state, held, ctx.caller);
    deed(state, tx, ctx, held, "agreed", { from: takenFrom(state, held.placedAt), forTeam });
    return accept({ taking: shown(state, ctx, heldNow(state, taking), facts) });
  });
}

// ---- stopping ----

/** Nothing hinders a stop: what can't be told of the hold isn't asked, and one that the hold's release has ended already
 *  may be stopped for good too, as may one that is suspended. */
export async function stopRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.stopLockedCopies>) {
  return state.transact(ctx, (tx) => {
    const none = sessionRefused(ctx);
    if (none !== null) return refuse(none);
    const held = takingFor(state, ctx, args.taking);
    if (held === null) return refuse("taking_unknown");
    if (!hasPart(ctx, held)) return refuse("not_yours_to_stop");
    if (!mayStop(standsNow(state, held, UNASKED).stands)) return refuse("taking_over");
    const { agreed } = held;
    deed(state, tx, ctx, held, "stopped", { forTeam: agreed !== null && isTeamTold(state, held, agreed.by) });
    return accept({ taking: shown(state, ctx, heldNow(state, held.taking), UNASKED) });
  });
}

// ---- reading ----

export async function takingsRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.takingsOf>) {
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  const hold = holdSeen(state, ctx, args.hold);
  if (hold === null) return refuse("hold_not_found");
  const takings = await Promise.all(takingsHeld(state, { hold: hold.hold }).map((one) => shownNow(state, ctx, one)));
  return accept({ takings });
}
export async function openRun(state: State, ctx: CallContext) {
  const none = sessionRefused(ctx);
  if (none !== null) return refuse(none);
  const mine = takingsHeld(state).filter((one) => hasPart(ctx, one));
  const all = await Promise.all(mine.map((one) => shownNow(state, ctx, one)));
  return accept({ takings: all.filter(({ stands }) => mayStop(stands)) });
}
