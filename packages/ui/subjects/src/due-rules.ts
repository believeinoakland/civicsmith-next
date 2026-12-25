// Choosing the rule that sets a due date: each deadline rule of the team's places, told by what it applies to, how much
// time it gives and from when, whom it binds and its law, with how current it is and what the places differ on.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type {
  DeadlineRule,
  PlaceBasis,
  PlaceSays,
  RuleAppliesTo,
  RuleChange,
  RuleDifference,
  RuleStart,
  RuleTime,
} from "@civicsmith/kernel-instance";
import {
  type Ask,
  called,
  figure,
  layout,
  look,
  paragraph,
  type Reading,
  type RowParts,
  said,
  state,
  strong,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { chooseEntry, type FromPlaces, howCurrent, noPlaces, placesDiffer, saidBy } from "./from-places.ts";
import { OPS } from "./ops.ts";
import { atTimes, dateShown, dot, gapless, inLine, note } from "./parts.ts";

export type RulesRead = { readonly places: readonly string[]; readonly rules: readonly DeadlineRule[] };
export const askRules = (): Ask<RulesRead> => look(OPS.deadlineRules, {});
type Days = NonNullable<DeadlineRule["onlyOn"]>;

const appliesSaid = (to: RuleAppliesTo): View =>
  to.what === "claim" ? said(codeWord("instance", "claim")) : called(to.label);

const ONE = {
  hours: "screen.due-date.one-hour",
  days: "screen.due-date.one-day",
  business_hours: "screen.due-date.one-business-hour",
  months: "screen.due-date.one-month",
  years: "screen.due-date.one-year",
} as const satisfies Readonly<Record<RuleTime["units"], WordKey>>;
const timeSaid = ({ amount, units, count }: RuleTime): View =>
  together(
    ...(amount === 1 ? [said(ONE[units])] : [figure(amount), gapless, said(codeWord("instance", units))]),
    count === null ? null : together(called(", "), said(codeWord("instance", count))),
  );
const startSaid = ({ start, office }: RuleStart): View =>
  together(
    said(codeWord("instance", start)),
    office === null ? null : called(` (${[...new Set([office.role, office.body])].join(", ")})`),
  );
const daysSaid = (days: Days): View =>
  together(...days.flatMap((day, nth) => [nth === 0 ? null : called(", "), said(codeWord("instance", day))]));

/** A fact of a rule by its name, with what is said of it. */
const factSaid = (fact: RuleDifference["fact"], says: View): View =>
  together(said(codeWord("instance", fact)), called(": "), says);
/** A fact that no place gives; one that the places differ on is told apart, with what each says. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
const unsaid = ({ withheld }: DeadlineRule, fact: RuleDifference["fact"]): ViewPart =>
  withheld.some((one) => one.fact === fact) ? null : factSaid(fact, said("screen.due-date.rule-unsaid"));

/** How much time it gives, and from when. */
function countSaid(rule: DeadlineRule): View {
  const { time, direction, countedFrom, onlyOn } = rule;
  const isWhole = time !== null && direction !== null && countedFrom !== null;
  return inLine(
    ...(isWhole
      ? [
          together(
            timeSaid(time),
            time.count === null ? gapless : called(", "),
            said(codeWord("instance", direction)),
            gapless,
            startSaid(countedFrom),
          ),
        ]
      : [
          time === null ? unsaid(rule, "time") : timeSaid(time),
          direction === null ? unsaid(rule, "direction") : factSaid("direction", said(codeWord("instance", direction))),
          countedFrom === null ? unsaid(rule, "counted_from") : factSaid("counted_from", startSaid(countedFrom)),
        ]),
    onlyOn === null ? null : together(said("screen.due-date.rule-only-on"), gapless, daysSaid(onlyOn)),
  );
}

/** A law by its citation, with how current what the places say of it is. */
const cited = (view: FromPlaces, citation: string, bases: readonly PlaceBasis[]): View =>
  together(called(citation), bases.length === 1 ? gapless : dot, howCurrent(view, bases));

/** How its text changes from a later day; the amount it then has is in the units it has now. */
const changeSaid = (view: FromPlaces, { time }: DeadlineRule, change: RuleChange): View =>
  inLine(
    together(
      said("screen.due-date.rule-from"),
      gapless,
      dateShown(change.from),
      called(": "),
      change.amount === null
        ? said(change.count === null ? "screen.due-date.rule-changes" : codeWord("instance", change.count))
        : time === null
          ? figure(change.amount)
          : timeSaid({ amount: change.amount, units: time.units, count: change.count }),
    ),
    cited(view, change.citation, change.bases),
  );

/** What the places differ on: that they do, and what each says. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function differing(view: FromPlaces, rule: DeadlineRule, given: RuleDifference): View {
  const told = <T>(places: readonly PlaceSays<T>[], saying: (says: T) => View): View =>
    layout(
      "stack",
      paragraph(factSaid(given.fact, placesDiffer())),
      ...places.map((one) => paragraph(saidBy(view, one, saying(one.says)))),
    );
  switch (given.fact) {
    case "label":
    case "else":
      return told(given.places, called);
    case "time":
      return told(given.places, timeSaid);
    case "direction":
    case "binds":
      return told<(typeof given.places)[number]["says"]>(given.places, (code) => said(codeWord("instance", code)));
    case "counted_from":
      return told(given.places, startSaid);
    case "weekdays":
      return told(given.places, daysSaid);
    case "change":
      return told(given.places, (change) => changeSaid(view, rule, change));
  }
}

function ruleSaid(view: FromPlaces, rule: DeadlineRule): Pick<RowParts, "words" | "beneath" | "says"> {
  const { label, appliesTo, binds, changes, citation, bases, withheld, passedOver } = rule;
  const more = [
    ...(changes === null ? [] : [paragraph(changeSaid(view, rule, changes))]),
    ...withheld.map((given) => differing(view, rule, given)),
    ...passedOver.map((other) =>
      paragraph(
        said("screen.due-date.rule-passed-over"),
        gapless,
        inLine(appliesSaid(other.appliesTo), cited(view, other.citation, other.bases)),
      ),
    ),
  ];
  return {
    words: strong(inLine(appliesSaid(appliesTo), label === null ? null : called(label))),
    beneath: [
      countSaid(rule),
      binds === null ? unsaid(rule, "binds") : factSaid("binds", said(codeWord("instance", binds))),
      cited(view, citation, bases),
    ],
    ...(more.length > 0 && { says: layout("stack", ...more) }),
  };
}

/** Whether there is any rule to choose. */
export const hasRules = (reading: Reading<RulesRead> | undefined): boolean =>
  reading?.is === "read" && reading.value.rules.length > 0;

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const chooseRule = (
  view: FromPlaces,
  reading: Reading<RulesRead> | undefined,
  chosen: string | null,
  change: (rule: string | null) => void,
): View =>
  together(
    strong(said("screen.due-date.rule")),
    state(atTimes(reading) ?? { is: "waiting" }, ({ places, rules }) =>
      rules.length === 0
        ? together(
            places.length === 0 ? noPlaces() : note("screen.due-date.rules-none"),
            note("screen.due-date.rules-otherwise"),
          )
        : chooseEntry({
            key: "due-rule",
            help: "screen.due-date.rule-help",
            entries: rules.map((rule) => ({ value: rule.rule, shown: ruleSaid(view, rule) })),
            chosen,
            change,
          }),
    ),
  );
