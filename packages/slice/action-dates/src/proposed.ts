// The dates a place's rules give for a kind of action, proposed and never stated by the machine.
import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { type EntryShown, kindForOffice, kindNow, ruleForOffice } from "@civicsmith/slice-action";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { byKey } from "./basis.ts";
import type { Eyes } from "./eyes.ts";
import { clocksOf, type HeldClock } from "./held.ts";
import { takenBack } from "./shown.ts";
import { dueOf, startWanted } from "./stands.ts";
import { asJson, isObject } from "./values.ts";

type Start = { readonly at: When } | { readonly event: EventId };
type RuleBasis = Extract<C.ClockBasis, { readonly rule: string }>;
type Proposed = C.ClockProposed["states"]["basis"];

const listOf = (view: Readonly<Record<string, unknown>>, name: string): readonly Readonly<Record<string, unknown>>[] =>
  Array.isArray(view[name]) ? view[name].filter(isObject) : [];
/** What a rule of a profile says of itself, as far as it is asked here. */
type Rule = Readonly<Record<string, unknown>>;

/** Which of a letter's moments starts a rule's time, by the profile's word for it. A start that isn't one of these is on
 *  no letter, and the member names it. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
const STARTS: Readonly<Record<string, (sent: EntryShown) => AsJson<When> | null>> = {
  received: (sent) => sent.receipt?.at ?? null,
  served: (sent) => (sent.receipt?.how === "served" ? sent.receipt.at : null),
  filed: (sent) => sent.at,
};
/** What the team asked by an action, as its duty to answer starts by it (`requestsSent` of `slice/action-keeping`): the
 *  first thing sent that stands, and each that is a request; and what asks for an earlier answer to be looked at again,
 *  which is an appeal where a law has one. */
const isAsking = (one: EntryShown, at: number): boolean =>
  (at === 0 || one.stage === "request") && one.stage !== "reconsideration";
const isAppeal = (one: EntryShown): boolean => one.stage === "reconsideration";
/** Which of the letters sent a rule of a kind of action is about, or `null` where that can't be told, or it is about no
 *  letter of the team's: what the team owes counts from what came to it. Of the rules on records requests a law names the
 *  one on the first answer, and cites the one on the decision of an appeal as it cites that stage. */
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
function lettersOf(view: Rule, rule: Rule, isRecords: boolean): typeof isAsking | null {
  if (!isRecords) return rule.owed_by === "body" ? isAsking : null;
  const laws = listOf(view, "records_laws");
  if (laws.some((law) => law.response === rule.rule)) return isAsking;
  const decides = laws
    .flatMap((law) => listOf(law, "stages"))
    .some(({ stage, citation }) => stage === "appeal_decision" && citation === rule.citation);
  return decides ? isAppeal : null;
}
/** Answers the starts of a rule's time, each `null` that nobody recorded. */
export type StartsOf = (view: Rule, rule: Rule) => readonly (Start | null)[];
/** The starts that an action's letters hold: of each that a rule is about and that stands. */
export const startsIn =
  (entries: readonly EntryShown[], isRecords: boolean): StartsOf =>
  (view, rule) => {
    const at = STARTS[String(rule.starts)];
    const about = at === undefined ? null : lettersOf(view, rule, isRecords);
    const sent = about === null ? [] : entries.filter((one) => one.is === "sent" && one.stands).filter(about);
    const starts = sent.map((one) => at?.(one) ?? null).map((when) => (when === null ? null : { at: when as When }));
    return starts.length === 0 ? [null] : starts;
  };

/** A date of a rule and start, named by nothing else, so that the same one is proposed under one name. Whose hours it is
 *  counted by doesn't matter: that moves once a profile names the office. */
const nameOf = ({ rule, anchor }: Pick<RuleBasis, "rule"> & { readonly anchor: Start | null }): string =>
  `rule.${sha256(canonicalJson(asJson({ rule, anchor })))}`;

const OWED: Readonly<Record<string, C.OwedBy>> = { body: "them", group: "us" };
type SpokenTo = Parameters<typeof ruleForOffice>[3];
/** Each date that the active profiles' rules give for a kind of action to whom it speaks to, counted from each start that
 *  `from` answers for the rule, undetermined where that is `null`. None is given of a rule for other bodies than the one it is judged by; one of which that can't be told says so, and beside it what the
 *  date is if it is. */
// canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:8mwfn6 — State a deadline with its legal basis
export function ruleDates(eyes: Eyes, kind: string, to: SpokenTo, from: StartsOf): readonly C.ClockProposed[] {
  const { actions, profiles } = eyes.state.given;
  const { view } = profiles();
  const venue = kindForOffice(actions, eyes.ctx, kind, to)?.venue ?? null;
  return listOf(view, "deadlines").flatMap((one) => {
    if (one.applies_to !== kind) return [];
    const [rule, starts] = [String(one.rule), String(one.starts)];
    const whose = ruleForOffice(actions, eyes.ctx, kind, to, rule);
    if (whose === "not_theirs") return [];
    const owedBy = OWED[String(one.owed_by)] ?? "undetermined";
    // What the team owes is counted where it files, by that venue's hours where it is the office's; what a body owes, by its own calendar.
    const office = owedBy === "us" && venue !== null && "name" in venue ? { venue: kind } : to.office;
    const says = typeof one.label === "string" ? one.label : rule.replaceAll("_", " ");
    return from(view, one).map((start) => {
      const basis = { basis: "rule", rule, anchor: start, office } as Omit<RuleBasis, "anchor"> & {
        anchor: Start | null;
      };
      const counted = start === null ? startWanted(starts) : dueOf(eyes.state, eyes.ctx, basis as RuleBasis);
      const ifTheirs = counted as AsJson<DueDate>;
      const due = whose === "theirs" ? ifTheirs : ({ undetermined: true, code: whose, ifTheirs } as const);
      return {
        proposed: nameOf(basis),
        states: { says, basis: basis as Proposed, owedBy },
        due,
      };
    });
  });
}
/** Two dates that are one in all, once. */
export const eachOnce = (dates: readonly C.ClockProposed[]): readonly C.ClockProposed[] => [
  ...new Map(dates.map((one) => [one.proposed, one])).values(),
];

const isStarted = ({ states: { basis } }: C.ClockProposed): boolean => "anchor" in basis && basis.anchor !== null;
/** Those of the dates given that no member stated, whatever became of it, but for one whose letter was taken back. Of
 *  several letters whose start isn't recorded, a date taken up is one's alone, and the others still want theirs. */
function unstated(eyes: Eyes, held: readonly HeldClock[], given: readonly C.ClockProposed[]) {
  const started = new Set(given.filter(isStarted).map((one) => one.proposed));
  const stated = held
    .filter((date) => !takenBack(eyes, date))
    .map(({ basis, takesUp }) => ({ takesUp, name: byKey(basis) ? nameOf(basis) : null }));
  return given.filter((one) => {
    const { proposed } = one;
    if (isStarted(one)) return !stated.some(({ takesUp, name }) => takesUp === proposed || name === proposed);
    const wanting = given.filter((other) => other.proposed === proposed).length;
    const taken = stated.filter(({ takesUp, name }) => takesUp === proposed && (name === null || !started.has(name)));
    return taken.length < wanting;
  });
}
/** The dates that rules give for an action, and that nobody has stated or waived. */
export function datesProposed(eyes: Eyes, id: string): readonly C.ClockProposed[] | null {
  const action = eyes.action(id);
  if (action === null) return null;
  const isRecords = kindNow(eyes.state.given.actions, action.kind)?.own === "records_request";
  const to = { office: action.to.is === "office" ? action.to.office : null, follows: action.follows?.action ?? null };
  const given = ruleDates(eyes, action.kind, to, startsIn(eyes.entries(id), isRecords));
  return eachOnce(unstated(eyes, clocksOf(eyes.state, id), given));
}
