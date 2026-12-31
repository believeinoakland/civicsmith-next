// What the case says of a rule, or of the act that it sets beside one, where the project's own papers tell it and the whole
// record tells it otherwise, by something not open to all the project: no more than that a record not shown is in conflict
// (`conflicts.ts`), as of a cited duty (`ended.ts`). `slice/norm-answers` judges both, on the days by which the case tells
// them and on no other, so that a paper on another day is told to nobody. What counts in the project and may go is worked
// out otherwise (`bound.ts`, and `slice/norm-answers` for a determination), so neither is compared with the whole record.

import type { PortionPath } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RuleToldOtherwise, RuleUnshown } from "@civicsmith/slice-case-check-forms";
import type { CarriedSide, CaseDocument } from "@civicsmith/slice-case-document";
import { actsHere, actToldApart, ruleToldApart } from "@civicsmith/slice-norm-answers";
import type { CopyContradiction } from "@civicsmith/slice-review-copies";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { NormId } from "@civicsmith/substrate-norms";
import type { EventId } from "@civicsmith/substrate-time";
import type { Ask, On, Span } from "./bound.ts";
import type { ChainMade } from "./chain.ts";
import { lawApartStated } from "./conflicts.ts";
import type { LawApart } from "./ended.ts";
import { isEventApart } from "./event-apart.ts";
import type { At } from "./legs.ts";
import { citeKey, type Making } from "./making.ts";
import type { FindingPin, Pins } from "./pins.ts";
import type { State } from "./state.ts";

/** A rule, whole or a portion of it, and the office or body that the case sets beside it. */
type Rule = Ask & { readonly path: PortionPath | null };
/** A leg on a standard, as it was measured (`bindingStated`). */
export type MeasuredLeg = At & Rule & { readonly on: On };

/** Whether a call sees something that tells a rule otherwise than the project's own papers, on one of these days: how it
 *  stood, or, of an outcome of the act given, whether another law of its list did. */
const ruleApart = (
  { given }: State,
  sight: CallContext,
  project: Id<string>,
  { norm, path, body }: Rule,
  by: { readonly days: readonly Span[]; readonly outcomeOf: string | null },
): boolean =>
  ruleToldApart(
    given.answers,
    sight,
    { project, norm, portion: path, office: body },
    { days: by.days, outcomeOf: by.outcomeOf as Id<string> | null },
  );

type RulePin = Pins["rulesStood"][number];
type ActPin = Pins["actsStood"][number];
/** Whether the whole record tells a rule of a prepared case otherwise, on the days that the project's own papers give its
 *  acts now, or on the one day that the case tells it on: asked at once and of nobody. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function isRuleApart(
  state: State,
  project: Id<string>,
  { norm, body, path, outcomeOf }: Pick<RulePin, "norm" | "body" | "path" | "outcomeOf">,
  on: NonNullable<RulePin["on"]>,
): boolean {
  const of = "day" in on ? [] : on.events.map((event) => ({ project, event: event as EventId }));
  const days = "day" in on ? [spanOf(on.day)] : actsHere(state.given.answers, of).flatMap(({ days: its }) => its ?? []);
  const rule = { norm: norm as NormId, body: body as EntityId, path: path as PortionPath | null };
  return ruleApart(state, state.given.whole(), project, rule, { days, outcomeOf });
}
const spanOf = (day: string): Span => ({ first: day, last: day });
/** The same of an act: whether it took place, and when. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const isActApart = ({ given }: State, project: Id<string>, { event }: Pick<ActPin, "event">): boolean =>
  actToldApart(given.answers, given.whole(), { project, event: event as Id<string> });

/** From before any rule was made to long after it may end: all the days on which one may turn lie in it. */
const EVER: readonly Span[] = [{ first: "1000-01-01", last: "9999-12-30" }];
/** Whether the two tell a rule otherwise on any day at all: all that can be asked for a case prepared in the form before,
 *  which keeps of no rule on which days it tells it. */
export const isRuleEverApart = (state: State, project: Id<string>, rule: Pick<RulePin, "norm" | "body" | "path">) =>
  ruleApart(
    state,
    state.given.whole(),
    project,
    { norm: rule.norm as NormId, body: rule.body as EntityId, path: rule.path as PortionPath | null },
    { days: EVER, outcomeOf: null },
  );

/** Where the case speaks of a rule. */
type RuleAt = Exclude<RuleToldOtherwise["at"], { readonly event: unknown }>;
/** One name for a rule beside an office at a leg, or as one act is judged by it: neither the day nor anything of what
 *  tells otherwise is in it. */
const ruleKey = ({ norm, path, body }: Rule, at: RuleAt): RuleUnshown =>
  [norm, body, "leg" in at ? "leg" : at.determination, ...(path === null ? [] : [path])].join(" ") as RuleUnshown;
/** One name for the act of a determination itself, which reads as that of no rule. */
const actKey = (determination: string): RuleUnshown => `act ${determination}` as RuleUnshown;
/** One for an event of the timeline. */
const eventKey = (event: string): RuleUnshown => `event ${event}` as RuleUnshown;
/** The rule that such a name is of, `null` for that of an act, of an event, of a conflict or of a duty. */
export function ruleOfKey(key: string): Rule | null {
  const [norm = "", body = "", , ...path] = key.split(" ");
  if (!norm.startsWith("STD-") || body === "") return null;
  return {
    norm: norm as NormId,
    body: body as EntityId,
    path: path.length === 0 ? null : (path.join(" ") as PortionPath),
  };
}

type Determined = CaseDocument["determinations"][number];
/** Whether the case states an outcome by a rule. */
const hasOutcome = (rule: NonNullable<Determined["rules"]>[number]): boolean => !("none" in rule);
/** Whether the case tells when an act was, or states an outcome that goes by it. */
const goesByDay = ({ act: { when, named }, rules = [] }: Determined): boolean =>
  when !== null || named.days !== null || rules.some(hasOutcome);

/** For each finding of the case, every rule that it is measured by, or that is set beside an act determined on it, of which
 *  something not open to all the project tells otherwise whether it was in force, or bound the office, on the days by which
 *  the case tells it, or, where the case states an outcome by the rule's list, whether another law of the list was: once for
 *  a finding, a rule and an office at its legs, and once for each act judged. And before these, once for each act, that such
 *  a thing tells otherwise when it was, or that it took place; and the same, after all of these, once for each other event
 *  of the timeline, beside a finding whose question is about whom it concerns. A determination
 *  that rests on none of the case's findings, as one that only an outcome names, has its statement with those of the breach
 *  that it cured, or else with the first that the case relies on, since the form of a case has each stand with one. How it
 *  stands, which an owner acknowledges, is the same whoever asks. `events` gives the event that the act of each
 *  determination is (`acts` of what `read` of the slot answers). */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
export function rulesApartStated(
  making: Making,
  { chain, pins, acts }: ChainMade,
  { determinations, outcomes }: Pick<CaseDocument, "determinations" | "outcomes">,
  events: ReadonlyMap<string, string | null>,
): readonly CopyContradiction[] {
  const { state, project, ctx, rests } = making;
  const whole = state.given.whole();
  const chosen = pins.filter(({ role }) => role !== null);
  const stated: CopyContradiction[] = [];
  const said = new Set<string>();
  /** Says it once for a finding, where the whole record tells it otherwise, and answers whether it does; `null` where that
   *  was said. */
  const say = (
    {
      pin,
      key,
      end,
      side,
    }: { readonly pin: FindingPin; readonly side: CarriedSide } & Pick<LawApart, "key"> & {
        readonly end: RuleToldOtherwise;
      },
    isApart: (sight: CallContext) => boolean,
  ): boolean | null => {
    const place = `${pin.question} ${key}`;
    if (said.has(place)) return null;
    said.add(place);
    if (!isApart(whole)) return false;
    const one = { question: pin.question as Id<"INQ">, key, unseen: !isApart(ctx), end };
    making.rulesApart.push(one);
    const how = state.how(project, "conflict", [pin.question, pin.version, key]);
    stated.push(lawApartStated(making, pin, one, side, how));
    return true;
  };
  /** The same of a rule on some days; and what of it is kept, by which it is asked again. Where an event isn't known, that
   *  can't be told. */
  const sayRule = (
    pin: FindingPin,
    rule: Rule,
    { days, on, outcomeOf }: { readonly days: readonly Span[]; readonly on: ByDays } & Pick<RulePin, "outcomeOf">,
    at: RuleAt,
    side: CarriedSide,
  ): void => {
    const its = { pin, key: ruleKey(rule, at), end: { rule: rule.norm, at }, side };
    const apart = say(its, (sight) => ruleApart(state, sight, project, rule, { days, outcomeOf }));
    if (apart === null) return;
    const { norm, body, path } = rule;
    const events = "day" in on ? [] : on.events.flatMap((event) => event ?? []);
    const isKnown = "day" in on || events.length === on.events.length;
    rests.rulesStood.push({
      ...{ finding: pin.question, norm, body, path, on: "day" in on ? on : { events }, outcomeOf },
      apart: isKnown ? apart : null,
    });
  };

  const eventOf = (determination: string): string | null => events.get(determination) ?? null;
  const restsOn = (item: number): readonly FindingPin[] => {
    const its = determinations[item]?.rests ?? [];
    return chosen.filter(({ key }) => its.some((one) => one.from === "this_case" && one.finding === key));
  };
  const first = chosen.find(({ role }) => role === "relied_on") ?? chosen[0];
  /** The findings with which what is said of a determination stands. */
  const standsWith = (item: number): readonly FindingPin[] => {
    const cured = outcomes.flatMap((one) =>
      one.is === "cure" && one.curedBy.determination === item ? restsOn(one.breach.determination) : [],
    );
    const each = [restsOn(item), [...new Set(cured)], first === undefined ? [] : [first]];
    return each.find((one) => one.length > 0) ?? [];
  };

  for (const [item, one] of determinations.entries()) {
    const { determination, act } = one;
    const event = eventOf(determination);
    if (event === null || !goesByDay(one)) continue;
    const at = { determination };
    const side: CarriedSide = { at: { to: "determination", item }, says: act.what };
    for (const pin of standsWith(item)) {
      const its = { pin, key: actKey(determination), end: { rule: null, at }, side };
      const of = { project, event: event as Id<string> };
      const apart = say(its, (sight) => actToldApart(state.given.answers, sight, of));
      if (apart !== null) rests.actsStood.push({ finding: pin.question, determination, event, apart });
    }
  }
  for (const { question, leg, on, ...rule } of making.measuredLegs) {
    const pin = chosen.find((one) => one.question === question);
    const its = chain?.find(({ key }) => key === pin?.key)?.legs[leg];
    if (pin === undefined || its === undefined || !("standard" in its)) continue;
    const judged = acts?.filter(({ findings }) => (findings as readonly string[]).includes(question)) ?? [];
    const by =
      "day" in on
        ? { days: [spanOf(on.day)], on }
        : { days: on.acts, on: { events: judged.map(({ determination }) => eventOf(determination)) } };
    const side: CarriedSide = { at: { to: "leg", finding: pin.key, leg }, says: its.standard.citedAs };
    sayRule(pin, rule, { ...by, outcomeOf: null }, { leg }, side);
  }
  for (const [item, { determination, rules = [] }] of determinations.entries()) {
    const act = acts?.find((one) => one.determination === determination);
    if (act?.acted == null) continue;
    const event = eventOf(determination);
    const by = { days: [act.acted], on: { events: [event] } };
    for (const pin of standsWith(item))
      for (const one of rules) {
        const { norm, portion, citedAs } = one;
        const rule = { norm: norm as NormId, path: portion as PortionPath | null, body: act.office };
        const says = portion === null ? citedAs : `${citedAs}, ${portion}`;
        const side: CarriedSide = { at: { to: "determination", item }, says };
        sayRule(pin, rule, { ...by, outcomeOf: hasOutcome(one) ? event : null }, { determination }, side);
      }
  }
  // Of an event that was told so already, as the act of a determination or by a connection, that is said once.
  const isTold = (id: string): boolean =>
    [...rests.actsStood, ...rests.eventsStood].some(({ event, apart }) => apart && making.eventNow(event) === id);
  for (const { id, item, finding, isOwn, isOut } of making.events) {
    const place = making.places.get(citeKey({ to: "timeline", occurrence: id as never }));
    const pin = chosen.find((one) => one.question === finding) ?? first;
    if (isOut || !isOwn || place === undefined || pin === undefined || isTold(id)) continue;
    const its = { pin, key: eventKey(id), end: { rule: null, at: { event: id } } };
    const apart = say({ ...its, side: { at: place, says: item.what } }, (sight) =>
      isEventApart(state, sight, project, id),
    );
    if (apart !== null) rests.eventsStood.push({ finding: pin.question, event: id, apart });
  }
  return stated;
}
/** The days by which a rule is told: those of acts, each by its event, `null` for one not known; or one day. */
type ByDays = { readonly events: readonly (string | null)[] } | { readonly day: string };
