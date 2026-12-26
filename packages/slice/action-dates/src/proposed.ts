// The dates a place's rules give for a kind of action, proposed and never stated by the machine.
import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, sha256 } from "@civicsmith/kernel-grammar";
import { type Addressee, type EntryShown, kindNow } from "@civicsmith/slice-action";
import type { DueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { clocksOf, type HeldClock } from "./held.ts";
import { takenBack } from "./shown.ts";
import { dueOf, startWanted } from "./stands.ts";
import { asJson, isObject } from "./values.ts";

type Start = { readonly at: When } | { readonly event: EventId };
type RuleBasis = Extract<C.ClockBasis, { readonly rule: string }>;
type Proposed = C.ClockProposed["states"]["basis"];

/** Which of a letter's moments starts a rule's time, by the profile's word for it. A start that isn't one of these is on
 *  no letter, and the member names it. */
// canon:6yqh7m — Receipt is recorded as a fact where the law counts from it
const STARTS: Readonly<Record<string, (sent: EntryShown) => AsJson<When> | null>> = {
  received: (sent) => sent.receipt?.at ?? null,
  served: (sent) => (sent.receipt?.how === "served" ? sent.receipt.at : null),
  filed: (sent) => sent.at,
};
/** The start that an action's letters hold: that of the first one sent, of those that stand, which has it. */
export const startIn =
  (entries: readonly EntryShown[]) =>
  (starts: string): Start | null => {
    for (const one of entries) {
      const at = one.is === "sent" && one.stands ? (STARTS[starts]?.(one) ?? null) : null;
      if (at !== null) return { at: at as When };
    }
    return null;
  };

/** A date of a rule, office and start, named by nothing else, so that the same one is proposed under one name. */
const nameOf = ({ rule, office, anchor }: Pick<RuleBasis, "rule" | "office"> & { anchor: Start | null }): string =>
  `rule.${sha256(canonicalJson(asJson({ rule, office, anchor })))}`;

const OWED: Readonly<Record<string, C.OwedBy>> = { body: "them", group: "us" };
/** Each date that the active profiles' rules give for a kind of action to an addressee, counted from the start that
 *  `from` answers for the profile's word, undetermined where it answers none. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:8mwfn6 — State a deadline with its legal basis
export function ruleDates(
  eyes: Eyes,
  kind: string,
  to: Pick<Extract<Addressee, { readonly is: "office" }>, "is" | "office"> | { readonly is: string },
  from: (starts: string) => Start | null,
): readonly C.ClockProposed[] {
  const { view } = eyes.state.given.profiles();
  const rules: readonly unknown[] = Array.isArray(view.deadlines) ? view.deadlines : [];
  const venue = kindNow(eyes.state.given.actions, kind)?.venue ?? null;
  return rules.flatMap((one) => {
    if (!isObject(one) || one.applies_to !== kind) return [];
    const [rule, starts] = [String(one.rule), String(one.starts)];
    const owedBy = OWED[String(one.owed_by)] ?? "undetermined";
    // What the team owes is counted where it files, by that venue's hours; what a body owes, by its own calendar.
    const office = owedBy === "us" && venue !== null ? { venue: kind } : "office" in to ? to.office : null;
    const start = from(starts);
    const basis = { basis: "rule", rule, anchor: start, office } as Omit<RuleBasis, "anchor"> & {
      anchor: Start | null;
    };
    const due: DueDate = start === null ? startWanted(starts) : dueOf(eyes.state, eyes.ctx, basis as RuleBasis);
    const says = typeof one.label === "string" ? one.label : rule.replaceAll("_", " ");
    return [
      {
        proposed: nameOf(basis),
        states: { says, basis: basis as Proposed, owedBy },
        due: due as AsJson<DueDate>,
      },
    ];
  });
}

/** Whether a member stated a rule's date already, whatever became of it, but for one whose letter was taken back. */
const isStated = (eyes: Eyes, dates: readonly HeldClock[], { proposed }: C.ClockProposed): boolean =>
  dates.some(
    (date) =>
      !takenBack(eyes, date) &&
      (date.takesUp === proposed || ("rule" in date.basis && nameOf(date.basis) === proposed)),
  );
/** The dates that rules give for an action, and that nobody has stated or waived. */
export function datesProposed(eyes: Eyes, id: string): readonly C.ClockProposed[] | null {
  const action = eyes.action(id);
  if (action === null) return null;
  const dates = clocksOf(eyes.state, id);
  return ruleDates(eyes, action.kind, action.to, startIn(eyes.entries(id))).filter(
    (one) => !isStated(eyes, dates, one),
  );
}
