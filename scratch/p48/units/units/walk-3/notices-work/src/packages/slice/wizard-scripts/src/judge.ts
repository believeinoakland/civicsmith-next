// What is wrong with a script, by what exists now. One place judges, for the acts that write a version or put one in
// use and for every read, so that what is offered and what would be accepted cannot differ.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, OpDescription } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { bodyOf, type State, shipped, standingOf } from "./state.ts";
import { accept, refuse, refuseStep, SCRIPT_LIMITS, sizeOf, textOf } from "./values.ts";

/** The screens and the acts there are, as one call finds them, and which acts take a draft. `acts` is `null` for a
 *  proposal, whose sender may be a class that is offered none: whatever turns on them is then left unjudged. */
export type Known = {
  readonly screens: ReadonlySet<string>;
  readonly acts: ReadonlyMap<string, OpDescription> | null;
  readonly drafted: ReadonlySet<string>;
};
export const known = (state: State, ctx: CallContext | null): Known => ({
  screens: new Set(state.given.screens()),
  acts: ctx === null ? null : new Map(state.given.acts(ctx).map((one) => [one.name as string, one])),
  drafted: new Set(state.given.drafted()),
});

/** Whether a member could simply take back what an act did. */
const isLight = ({ weight }: OpDescription): boolean =>
  weight !== null && (weight.rung === null || weight.rung === "reversible") && !weight.effectOutside;
/** Whether a draft beside an act would speak for the member. Its weight alone doesn't tell: an act that is simply taken
 *  back may still ask for the member's reason. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
// canon:g0dss1 — In descriptive own-words fields a labeled draft may be offered, and is the member's only when kept or edited
function speaksFor({ acts, drafted }: Known, act: string | null): boolean {
  if (act === null) return true;
  const one = acts?.get(act);
  // An act that isn't there is refused as unknown.
  if (acts !== null && one === undefined) return false;
  return !drafted.has(act) || (one !== undefined && !isLight(one));
}

/** The faults of the steps themselves, whatever becomes of their side trips. */
// canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
function ownFaults(there: Known, { steps }: C.ScriptBody): readonly C.ScriptFault[] {
  const { screens, acts } = there;
  return steps.flatMap(({ screen, act, what, why, draft }, at) => {
    const found: C.ScriptFaultCode[] = [];
    if (!screens.has(screen)) found.push("screen_unknown");
    if (act !== null && acts?.has(act) === false) found.push("act_unknown");
    if (what === null || why === null) found.push("step_unexplained");
    if (draft !== null && speaksFor(there, act)) found.push("step_concludes");
    return found.map((code) => ({ code, step: at + 1 }));
  });
}

/** The version in use of a script of the team's and what it says, or `null`. */
function inUse(state: State, script: string): C.ScriptBody | null {
  const one = standingOf(state, script);
  return one === null || one.inUse === null ? null : bodyOf(state, one.script, one.inUse);
}
const isOffered = (state: State, there: Known, wizard: string): boolean => {
  if (shipped(state, wizard) !== null) return true;
  const body = inUse(state, wizard);
  return body !== null && ownFaults(there, body).length === 0;
};
/** Whether the side trips from `wizard` lead to `self`, however far. Civicsmith's own never lead to a team's. */
function leadsTo(state: State, wizard: string, self: string): boolean {
  const seen = new Set<string>();
  const ahead = [wizard];
  for (let next = ahead.pop(); next !== undefined; next = ahead.pop()) {
    if (next === self) return true;
    if (seen.has(next)) continue;
    seen.add(next);
    for (const { trip } of inUse(state, next)?.steps ?? []) if (trip !== null) ahead.push(trip);
  }
  return false;
}
// canon:2t76ny — A wizard step may start another wizard and return to the step it left
function tripFaults(state: State, there: Known, { steps }: C.ScriptBody, self: string | null) {
  return steps.flatMap(({ trip }, at): readonly C.ScriptFault[] => {
    if (trip === null) return [];
    if (self !== null && leadsTo(state, trip, self)) return [{ code: "trip_never_returns", step: at + 1 }];
    return isOffered(state, there, trip) ? [] : [{ code: "trip_unknown", step: at + 1 }];
  });
}

/** Every fault of a script, in the order of its steps; `self` is the script it is of, `null` for one still to begin. */
export const faultsOf = (state: State, there: Known, body: C.ScriptBody, self: string | null) =>
  [...ownFaults(there, body), ...tripFaults(state, there, body, self)].sort((a, b) => a.step - b.step);
/** Whether a script in use may no longer be offered. */
// canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
export const isBroken = (there: Known, body: C.ScriptBody): boolean => firstBreak(there, body) !== null;
/** The first step for which a script in use may no longer be offered, or `null`. */
export const firstBreak = (there: Known, body: C.ScriptBody): number | null => ownFaults(there, body)[0]?.step ?? null;
/** The steps whose side trip leads nowhere now. */
export const tripsGone = (state: State, there: Known, { steps }: C.ScriptBody): readonly number[] =>
  steps.flatMap(({ trip }, at) => (trip === null || isOffered(state, there, trip) ? [] : [at + 1]));

type Drafted = Exclude<C.ScriptFaultCode, C.StepUnexplained>;
/** Refuses a script by its first fault. Words still missing are let through unless it is to be put in use. */
export function drafted(
  state: State,
  ctx: CallContext,
  body: C.ScriptBody,
  self: string | null,
): Outcome<true, Drafted, OffendingItems> {
  const fault = faultsOf(state, known(state, ctx), body, self).find(({ code }) => code !== "step_unexplained");
  return fault === undefined ? accept(true) : refuseStep(fault.code as Drafted, fault.step);
}
/** Refuses a script by its first fault; `ctx` is `null` for a proposal, whose acts are judged later. */
export function usable(
  state: State,
  ctx: CallContext | null,
  body: C.ScriptBody,
  self: string | null,
): Outcome<true, C.ScriptFaultCode, OffendingItems> {
  const [fault] = faultsOf(state, known(state, ctx), body, self);
  return fault === undefined ? accept(true) : refuseStep(fault.code, fault.step);
}

/** A script's text as it is kept, blanks read as not said, or why it can't be: it judges the form, and not what the
 *  steps name. */
export function cleaned(given: C.ScriptBody): Outcome<C.ScriptBody, C.ScriptMalformed, OffendingItems> {
  const name = textOf(given.name, SCRIPT_LIMITS.name);
  if (!name.ok || name.value === null) return refuse("script_malformed");
  if (given.steps.length === 0 || given.steps.length > SCRIPT_LIMITS.steps) return refuse("script_malformed");
  const steps: C.Step[] = [];
  for (const { screen, act, trip, ...words } of given.steps) {
    const what = textOf(words.what, SCRIPT_LIMITS.what);
    const why = textOf(words.why, SCRIPT_LIMITS.why);
    const draft = textOf(words.draft, SCRIPT_LIMITS.draft, true);
    if (!what.ok || !why.ok || !draft.ok) return refuseStep("script_malformed", steps.length + 1);
    steps.push({ screen, act, what: what.value, why: why.value, draft: draft.value, trip });
  }
  const body = { name: name.value, steps };
  return sizeOf(body) > SCRIPT_LIMITS.body ? refuse("script_malformed") : accept(body);
}

/** Refuses the first step that is on a screen and at an act the original doesn't have, or has fewer times: what
 *  nobody recorded is never added by hand. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export function within(body: C.ScriptBody, original: C.ScriptBody): Outcome<true, C.StepNotRecorded, OffendingItems> {
  const pair = ({ screen, act }: C.Step) => JSON.stringify([screen, act]);
  const left = new Map<string, number>();
  for (const step of original.steps) left.set(pair(step), (left.get(pair(step)) ?? 0) + 1);
  for (const [at, step] of body.steps.entries()) {
    const times = left.get(pair(step)) ?? 0;
    if (times === 0) return refuseStep("step_not_recorded", at + 1);
    left.set(pair(step), times - 1);
  }
  return accept(true);
}
