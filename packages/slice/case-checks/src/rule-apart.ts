// Whether a rule that the case speaks of was in force on the day, and bound the office: where the project's own papers
// tell the one or the other, and the whole record tells it otherwise, by something not open to all the project, the case
// says no more than that a record not shown is in conflict (`conflicts.ts`), as of the end of a duty's law (`ended.ts`).
// Both are asked of the norm's own owner, in two sights. What counts in the project and may go is worked out otherwise
// (`bound.ts`, and `slice/norm-answers` for a determination), so neither is compared with the whole record.

import type { PortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Id, instantAt, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RuleToldOtherwise, RuleUnshown } from "@civicsmith/slice-case-check-forms";
import type { CarriedSide, CaseDocument } from "@civicsmith/slice-case-document";
import type { CopyContradiction } from "@civicsmith/slice-review-copies";
import type { EntityId } from "@civicsmith/substrate-entities";
import { binds, daysToAsk } from "@civicsmith/substrate-norm-binding";
import { inForce, inForceTurns, type NormId } from "@civicsmith/substrate-norms";
import { type Ask, answerOf, type On, turnsOn } from "./bound.ts";
import type { ChainMade } from "./chain.ts";
import { lawApartStated } from "./conflicts.ts";
import type { At } from "./legs.ts";
import type { Making } from "./making.ts";
import type { FindingPin, Pins } from "./pins.ts";
import { ownSightOfRules } from "./seen.ts";
import type { State } from "./state.ts";
import { asJson } from "./values.ts";

/** A rule, whole or a portion of it, and the office or body that the case sets beside it. */
type Rule = Ask & { readonly path: PortionPath | null };
/** A leg on a standard, as it was measured (`bindingStated`). */
export type MeasuredLeg = At & Rule & { readonly on: On };

/** How a rule stands to a sight on a day, each `null` where that isn't known. */
type Stood = { readonly force: "in_force" | "overridden" | "not_in_force" | null; readonly binds: string | null };
function stoodTo({ given }: State, sight: CallContext, { norm, path, body }: Rule, date: string): Stood {
  const force = inForce(given.norms, sight, { norm, path, date, asRule: path === null });
  const bound = binds(given.bindings, sight, { norm, path, body, date });
  const answer = bound.ok ? answerOf(bound.value, true) : "undetermined";
  return { force: force.ok ? forceOf(force.value, norm) : null, binds: answer === "undetermined" ? null : answer };
}
/** Of a day on which another version was in force this one wasn't. */
const forceOf = ({ answer, version }: { readonly answer: string; readonly version: NormId | null }, norm: NormId) => {
  if (answer === "undetermined") return null;
  if (answer === "not_in_force" || (version !== null && version !== norm)) return "not_in_force";
  return answer === "overridden" ? "overridden" : "in_force";
};
/** Whether another sight tells otherwise what the first one knows: of what that leaves open the case says nothing firm. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isOtherwise = (own: Stood, other: Stood): boolean =>
  (own.force !== null && own.force !== other.force) || (own.binds !== null && own.binds !== other.binds);

/** Each day on which how the rule stands may turn, by the project's own papers or by the whole record, with the day before,
 *  so that a stretch between two of them is asked at both its ends. None is ever kept or shown. */
function turnsOf(state: State, sights: readonly CallContext[], { norm, path, body }: Rule) {
  return sights.flatMap((sight): { readonly days: readonly string[] }[] => {
    const force = inForceTurns(state.given.norms, sight, { norm, path, asRule: path === null });
    const days = force.ok ? force.value.days.flatMap((day) => [dayBefore(day), day]) : [];
    return [{ days }, ...(turnsOn(state, { norm, body }, sight) ?? [])];
  });
}
const DAY = 86_400_000;
const dayBefore = (day: string): string => new Date(Date.parse(day) - DAY).toISOString().slice(0, 10);
const sightsOf = (state: State, project: Id<string>) => [ownSightOfRules(state, project), state.given.whole()] as const;
/** Whether, on one of the days at least by which the case tells it, the whole record tells otherwise how a rule stood than
 *  the project's own sight does: `null` where it doesn't, else what tells of another sight whether it sees that too. */
function apartOn(state: State, project: Id<string>, rule: Rule, on: On) {
  const [own, whole] = sightsOf(state, project);
  const turns = "day" in on ? [] : turnsOf(state, [own, whole], rule);
  const days = "day" in on ? [on.day] : on.acts.flatMap((act) => daysToAsk(act, turns));
  const stood = [...new Set(days)].map((day) => [day, stoodTo(state, own, rule, day)] as const);
  const isApartTo = (sight: CallContext): boolean =>
    stood.some(([day, one]) => isOtherwise(one, stoodTo(state, sight, rule, day)));
  return isApartTo(whole) ? isApartTo : null;
}
/** Every day, of all on which the rule may turn and today, on which the two tell it otherwise, with what each does. */
function apartEver(state: State, project: Id<string>, rule: Rule) {
  const [own, whole] = sightsOf(state, project);
  const today = instantAt(state.given.clock.now(), "second").slice(0, 10);
  const turns = turnsOf(state, [own, whole], rule).flatMap(({ days }) => days);
  const asked = [...[...new Set(turns)].sort().map((day) => [day, day] as const), ["today", today] as const];
  return asked.flatMap(([name, day]) => {
    const [one, other] = [stoodTo(state, own, rule, day), stoodTo(state, whole, rule, day)];
    return isOtherwise(one, other) ? [[name, one, other] as const] : [];
  });
}
/** A mark over that, made under the project's secret, since days are few and could be tried: another once anything told
 *  since has the two differ otherwise, though no feed tells of it, as of a vote taken back or of the day of an event. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const ruleMark = (state: State, project: Id<string>, { norm, body, path }: RulePin): Sha256Hex | null => {
  const rule = { norm: norm as NormId, body: body as EntityId, path: path as PortionPath | null };
  return state.under(project, `rule ${canonicalJson(asJson([norm, body, path, apartEver(state, project, rule)]))}`);
};
type RulePin = Omit<Pins["rulesStood"][number], "mark">;

/** One name for a rule beside an office at a leg, or as one act is judged by it: neither the day nor anything of what
 *  tells otherwise is in it. */
const ruleKey = ({ norm, path, body }: Rule, at: RuleToldOtherwise["at"]): RuleUnshown =>
  [norm, body, "leg" in at ? "leg" : at.determination, ...(path === null ? [] : [path])].join(" ") as RuleUnshown;
/** The rule that such a name is of, `null` for that of a conflict or of a duty. */
export function ruleOfKey(key: string): Rule | null {
  const [norm = "", body = "", , ...path] = key.split(" ");
  if (!norm.startsWith("STD-") || body === "") return null;
  return {
    norm: norm as NormId,
    body: body as EntityId,
    path: path.length === 0 ? null : (path.join(" ") as PortionPath),
  };
}

/** For each finding of the case, every rule that it is measured by, or that is set beside an act determined on it, of which
 *  something not open to all the project tells otherwise whether it was in force, or bound the office, on the days by which
 *  the case tells it: once for a finding, a rule and an office at its legs, and once for each act judged. A determination
 *  that rests on none of the case's findings, as one that only an outcome names, has its statement with those of the breach
 *  that it cured, or else with the first that the case relies on, since the form of a case has each stand with one. How it
 *  stands, which an owner acknowledges, is the same whoever asks. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function rulesApartStated(
  making: Making,
  { chain, pins, acts }: ChainMade,
  { determinations, outcomes }: Pick<CaseDocument, "determinations" | "outcomes">,
): readonly CopyContradiction[] {
  const { state, project, ctx } = making;
  const chosen = pins.filter(({ role }) => role !== null);
  const stated: CopyContradiction[] = [];
  const say = (pin: FindingPin, rule: Rule, on: On, at: RuleToldOtherwise["at"], side: CarriedSide): void => {
    const key = ruleKey(rule, at);
    if (making.rulesApart.some((one) => one.key === key && one.question === pin.question)) return;
    pinned(making, rule);
    const apart = apartOn(state, project, rule, on);
    if (apart === null) return;
    const one = { question: pin.question as Id<"INQ">, key, unseen: !apart(ctx), end: { rule: rule.norm, at } };
    making.rulesApart.push(one);
    const how = state.how(project, "conflict", [pin.question, pin.version, key]);
    stated.push(lawApartStated(making, pin, one, side, how));
  };
  for (const { question, leg, on, ...rule } of making.measuredLegs) {
    const pin = chosen.find((one) => one.question === question);
    const its = chain?.find(({ key }) => key === pin?.key)?.legs[leg];
    if (pin === undefined || its === undefined || !("standard" in its)) continue;
    say(pin, rule, on, { leg }, { at: { to: "leg", finding: pin.key, leg }, says: its.standard.citedAs });
  }
  const restsOn = (item: number): readonly FindingPin[] => {
    const rests = determinations[item]?.rests ?? [];
    return chosen.filter(({ key }) => rests.some((one) => one.from === "this_case" && one.finding === key));
  };
  const first = chosen.find(({ role }) => role === "relied_on") ?? chosen[0];
  for (const [item, { determination, rules = [] }] of determinations.entries()) {
    const act = acts?.find((one) => one.determination === determination);
    if (act?.acted == null) continue;
    const on = { acts: [act.acted] };
    const cured = outcomes.flatMap((one) =>
      one.is === "cure" && one.curedBy.determination === item ? restsOn(one.breach.determination) : [],
    );
    const its = [restsOn(item), [...new Set(cured)], first === undefined ? [] : [first]].find((one) => one.length > 0);
    for (const pin of its ?? [])
      for (const { norm, portion, citedAs } of rules) {
        const rule = { norm: norm as NormId, path: portion as PortionPath | null, body: act.office };
        const says = portion === null ? citedAs : `${citedAs}, ${portion}`;
        say(pin, rule, on, { determination }, { at: { to: "determination", item }, says });
      }
  }
  return stated;
}
/** Keeps how a rule stood by both, whether or not they differ, so that a paper that comes in later is noticed. */
function pinned({ state, project, rests }: Making, { norm, body, path }: Rule): void {
  if (rests.rulesStood.some((one) => one.norm === norm && one.body === body && one.path === path)) return;
  rests.rulesStood.push({ norm, body, path, mark: ruleMark(state, project, { norm, body, path }) });
}
/** Whether something still tells otherwise how a rule stood than the project's own sight, as a prepared case says: asked at
 *  once and of nobody, and by whether the two differ on any day at all, so that another day given there is no change. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const isRuleStillApart = (state: State, project: Id<string>, rule: Rule): boolean =>
  apartEver(state, project, rule).length > 0;
