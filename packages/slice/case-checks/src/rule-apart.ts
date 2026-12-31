// Whether a rule that the case speaks of was in force on the day, and bound the office: where the project's own papers
// tell the one or the other, and the whole record tells it otherwise, by something not open to all the project, the case
// says no more than that a record not shown is in conflict (`conflicts.ts`), as of the end of a duty's law (`ended.ts`).
// Both are asked of the norm's own owner, in two sights. What counts in the project and may go is worked out otherwise
// (`bound.ts`, and `slice/norm-answers` for a determination), so neither is compared with the whole record.

import type { PortionPath } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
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
import { normsBehind } from "./measured.ts";
import type { FindingPin, Pins } from "./pins.ts";
import { ownSight } from "./seen.ts";
import type { State } from "./state.ts";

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

/** Each day on which how the rule stands may turn, by the whole record. None is ever kept or shown. */
function turnsOf(state: State, { norm, path, body }: Rule): readonly { readonly days: readonly string[] }[] {
  const { norms, whole } = state.given;
  const force = inForceTurns(norms, whole(), { norm, path, asRule: path === null });
  return [...(force.ok ? [force.value] : []), ...(turnsOn(state, { norm, body }) ?? [])];
}
/** Whether, on one of these days at least, the whole record tells otherwise how a rule stood than the project's own sight
 *  does: `null` where it doesn't, else what tells of another sight whether it sees that too. */
function apartOn(state: State, project: Id<string>, rule: Rule, days: readonly string[]) {
  const [own, whole] = [ownSight(state, project), state.given.whole()];
  const stood = [...new Set(days)].map((day) => [day, stoodTo(state, own, rule, day)] as const);
  const isApartTo = (sight: CallContext): boolean =>
    stood.some(([day, one]) => isOtherwise(one, stoodTo(state, sight, rule, day)));
  return isApartTo(whole) ? isApartTo : null;
}

/** One name for a rule beside an office: neither the day, the act nor anything of what tells otherwise is in it. */
const ruleKey = ({ norm, path, body }: Rule): RuleUnshown =>
  [norm, body, ...(path === null ? [] : [path])].join(" ") as RuleUnshown;
/** The rule that such a name is of, `null` for that of a conflict or of a duty. */
export function ruleOfKey(key: string): Rule | null {
  const [norm = "", body = "", ...path] = key.split(" ");
  if (!norm.startsWith("STD-") || body === "") return null;
  return {
    norm: norm as NormId,
    body: body as EntityId,
    path: path.length === 0 ? null : (path.join(" ") as PortionPath),
  };
}

/** For each finding of the case, every rule that it is measured by, or that is set beside an act determined on it, of which
 *  something not open to all the project tells otherwise whether it was in force, or bound the office, on the days by which
 *  the case tells it: once for a finding, a rule and an office. A determination that rests on none of the case's findings,
 *  as one that only an outcome names, has its statement with the first that the case relies on, since the form of a
 *  case has each stand with one. How it stands, which an owner acknowledges, is the same whoever asks. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
export function rulesApartStated(
  making: Making,
  { chain, pins, acts }: ChainMade,
  determinations: CaseDocument["determinations"],
): readonly CopyContradiction[] {
  const { state, project, ctx } = making;
  const chosen = pins.filter(({ role }) => role !== null);
  const stated: CopyContradiction[] = [];
  const seen = new Set<string>();
  const say = (pin: FindingPin, rule: Rule, on: On, at: RuleToldOtherwise["at"], side: CarriedSide): void => {
    const key = ruleKey(rule);
    if (seen.has(`${pin.question} ${key}`)) return;
    const turns = "day" in on ? [] : turnsOf(state, rule);
    const days = "day" in on ? [on.day] : on.acts.flatMap((act) => daysToAsk(act, turns));
    const apart = apartOn(state, project, rule, days);
    if (apart === null) return;
    seen.add(`${pin.question} ${key}`);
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
  const first = chosen.find(({ role }) => role === "relied_on") ?? chosen[0];
  for (const [item, { determination, rests, rules = [] }] of determinations.entries()) {
    const act = acts?.find((one) => one.determination === determination);
    if (act?.acted == null) continue;
    const on = { acts: [act.acted] };
    const keys = new Set(rests.flatMap((one) => (one.from === "this_case" ? [one.finding] : [])));
    const its = chosen.filter(({ key }) => keys.has(key));
    for (const pin of its.length > 0 || first === undefined ? its : [first])
      for (const { norm, portion, citedAs } of rules) {
        const rule = { norm: norm as NormId, path: portion as PortionPath | null, body: act.office };
        const says = portion === null ? citedAs : `${citedAs}, ${portion}`;
        say(pin, rule, on, { determination }, { at: { to: "determination", item }, says });
      }
  }
  return stated;
}

const DAY = 86_400_000;
const dayBefore = (day: string): string => new Date(Date.parse(day) - DAY).toISOString().slice(0, 10);
/** Whether something still tells otherwise how a rule stood than the project's own sight, as a prepared case says: asked at
 *  once and of nobody, and by whether the two differ on any day at all, so that another day given there is no change. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function isRuleStillApart(state: State, project: Id<string>, rule: Rule, today: string): boolean {
  const turns = turnsOf(state, rule)
    .flatMap(({ days }) => days)
    .sort();
  const [first] = turns;
  const days = [...(first === undefined ? [] : [dayBefore(first)]), ...turns, today];
  return apartOn(state, project, rule, days) !== null;
}
/** Whether something told of these norms may bear on how a rule that the case sets beside an act stood: it is one of them,
 *  or one of them leads to it for an office of the case. What the case says of it may be as before, or a conflict come to
 *  be stated beside it: only judging the case again tells. */
export const bearsOnRules = (
  state: State,
  { rules, concerned }: Pick<Pins, "rules" | "concerned">,
  norms: readonly string[],
): boolean =>
  rules.some(
    ({ norm }) =>
      norms.includes(norm) ||
      (concerned ?? []).some((body) =>
        normsBehind(state, turnsOn(state, { norm: norm as NormId, body: body as EntityId }) ?? []).some((one) =>
          norms.includes(one),
        ),
      ),
  );
