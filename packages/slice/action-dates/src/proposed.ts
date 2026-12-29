// The dates a place's rules give for a kind of action, proposed and never stated by the machine.
import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { type EntryId, type EntryShown, kindForOffice, kindNow, ruleForOffice } from "@civicsmith/slice-action";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { byKey } from "./basis.ts";
import { endedOf } from "./ended.ts";
import type { Eyes } from "./eyes.ts";
import { clocksOf, type HeldClock } from "./held.ts";
import { takenBack } from "./shown.ts";
import { daysDue, dueOf, goneOf, startWanted } from "./stands.ts";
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
/** A start of a rule's time, `null` that nobody recorded, with the letter it is of, or `null` for none. */
export type StartOf = { readonly start: Start | null; readonly letter: EntryId | null };
export type StartsOf = (view: Rule, rule: Rule) => readonly StartOf[];
/** The starts that an action's letters hold: of each that a rule is about and that stands. */
export const startsIn =
  (entries: readonly EntryShown[], isRecords: boolean): StartsOf =>
  (view, rule) => {
    const at = STARTS[String(rule.starts)];
    const about = at === undefined ? null : lettersOf(view, rule, isRecords);
    const sent = about === null ? [] : entries.filter((one) => one.is === "sent" && one.stands).filter(about);
    if (sent.length === 0) return [{ start: null, letter: null }];
    return sent.map((one) => {
      const when = at?.(one) ?? null;
      return { start: when === null ? null : { at: when as When }, letter: one.entry };
    });
  };

/** A date of a rule and its start, or, where that isn't recorded, the letter that wants it: named by nothing else, so that
 *  the same one is proposed under one name. Whose hours it is counted by doesn't matter: that moves once a profile names
 *  the office. */
const nameOf = (
  { rule, anchor }: Pick<RuleBasis, "rule"> & { readonly anchor: unknown },
  letter: EntryId | null,
): string => `rule.${sha256(canonicalJson(asJson({ rule, anchor: anchor ?? { of: letter } })))}`;

const OWED: Readonly<Record<string, C.OwedBy>> = { body: "them", group: "us" };
type SpokenTo = Parameters<typeof ruleForOffice>[3];
/** Each date that the active profiles' rules give for a kind of action to whom it speaks to, counted from each start that
 *  `from` answers for the rule, undetermined where that is `null`. None is given of a rule for other bodies than the one
 *  it is judged by; one of which that can't be told says so, and beside it what the date is if it is. */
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
    return from(view, one).map(({ start, letter }) => {
      const basis = { basis: "rule", rule, anchor: start, office } as Omit<RuleBasis, "anchor"> & {
        anchor: Start | null;
      };
      const counted = start === null ? startWanted(starts) : dueOf(eyes.state, eyes.ctx, basis as RuleBasis);
      const ifTheirs = counted as AsJson<DueDate>;
      const due = whose === "theirs" ? ifTheirs : ({ undetermined: true, code: whose, ifTheirs } as const);
      return {
        proposed: nameOf(basis, letter),
        entry: letter,
        states: { says, basis: basis as Proposed, owedBy },
        due,
        removed: goneOf(eyes.state, eyes.ctx, start !== null && "event" in start ? start.event : null),
      };
    });
  });
}
/** Two dates that are one in all, once. */
export const eachOnce = (dates: readonly C.ClockProposed[]): readonly C.ClockProposed[] =>
  dates.filter(({ proposed }, at) => dates.findIndex((one) => one.proposed === proposed) === at);

/** Those of the dates given that no member stated, whatever became of it, but for one whose letter was taken back. One
 *  taken up before anything was sent is that of the first letter. */
function unstated(eyes: Eyes, held: readonly HeldClock[], given: readonly C.ClockProposed[]) {
  const stated = new Set(
    held
      .filter((date) => !takenBack(eyes, date))
      .flatMap(({ basis, takesUp }) => [
        ...(takesUp === null ? [] : [takesUp]),
        ...(byKey(basis) ? [nameOf(basis, null)] : []),
      ]),
  );
  const met = new Set<string>();
  return given.filter(({ proposed, states: { basis } }) => {
    if (!("rule" in basis)) return false;
    const isFirst = !met.has(basis.rule);
    met.add(basis.rule);
    return (
      !stated.has(proposed) &&
      !(isFirst && basis.anchor === null && stated.has(nameOf({ rule: basis.rule, anchor: null }, null)))
    );
  });
}
/** The dates that rules give for an action, and that nobody has stated or waived, but for one that fell due after the end of
 *  every law the action goes under. */
export function datesProposed(eyes: Eyes, id: string): readonly C.ClockProposed[] | null {
  const action = eyes.action(id);
  if (action === null) return null;
  const isRecords = kindNow(eyes.state.given.actions, action.kind)?.own === "records_request";
  const to = { office: action.to.is === "office" ? action.to.office : null, follows: action.follows?.action ?? null };
  const given = ruleDates(eyes, action.kind, to, startsIn(eyes.entries(id), isRecords));
  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  const isOwed = ({ entry, states: { basis }, due }: C.ClockProposed): boolean =>
    basis === null || !("anchor" in basis) || basis.anchor === null || "ifTheirs" in due
      ? true
      : endedOf(
          eyes,
          { action: action.action, entry, basis: basis as RuleBasis, law: null },
          daysDue(due as DueDate),
        ) === null;
  return eachOnce(unstated(eyes, clocksOf(eyes.state, id), given)).filter(isOwed);
}
