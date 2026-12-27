// Help: how a records request works, by what the rules of the team's places give: the laws a request is made under, what
// to ask for and what to expect, and how long an office has, each with its source. What they don't give is said not to be
// known here, and is never filled in from what is usual.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type {
  DeadlineRule,
  HeldPlace,
  PlaceBasis,
  PlaceSays,
  RuleChange,
  RuleDifference,
  RuleStart,
  RuleTime,
} from "@civicsmith/kernel-instance";
import type { OwnActionKind } from "@civicsmith/slice-action";
import type { ProcedureGuides } from "@civicsmith/slice-guides";
import {
  type Ask,
  called,
  day,
  each,
  figure,
  heading,
  layout,
  link,
  list,
  look,
  paragraph,
  quiet,
  type Reading,
  row,
  type Screen,
  said,
  section,
  state,
  strong,
  subsection,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { howCurrent, nothingFrom, placeNamed } from "./from-places.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, joined, space } from "./parts.ts";

type Kind = Answer<"actionKinds">["kinds"][number];
type Reads = {
  readonly rules: Answer<"deadlineRules">;
  readonly kinds: { readonly given: readonly Kind[]; readonly each: readonly Reading<ProcedureGuides>[] };
  /** Every place this release holds, by which one is named that says something else than another. */
  readonly held: readonly HeldPlace[];
};
/** What is told of a kind rests on: the names of the places, and the member's language. */
type Told = { readonly held: Reading<Reads["held"]>; readonly language: string };

/** The one kind that seeks evidence and asks for no records: a request for a comment, which is Civicsmith's own. */
const COMMENT: OwnActionKind = "request_for_comment";
/** The kinds of action that ask for records: those that seek evidence, but for a request for a comment. One for which the
 *  places give no law is among them, and is said to have none here. */
const kindsAsked = (): Ask<readonly Kind[]> =>
  taken(look(OPS.actionKinds, { office: null }), ({ kinds }) =>
    kinds.filter(({ kind, evidenceSeeking }) => evidenceSeeking && (kind as string) !== COMMENT),
  );
const isOf =
  ({ kind }: Kind) =>
  ({ appliesTo }: Pick<DeadlineRule, "appliesTo">): boolean =>
    appliesTo.what === "action_kind" && appliesTo.kind === (kind as string);

/** A law by its citation, and how current what is said of it is. */
const cited = (citation: string, bases: Parameters<typeof howCurrent>[0], language: string): View =>
  together(called(citation), space, howCurrent(bases, language));

// ---- how long the office has ----

const ONE = {
  hours: "screen.due-date.one-hour",
  days: "screen.due-date.one-day",
  business_hours: "screen.due-date.one-business-hour",
  months: "screen.due-date.one-month",
  years: "screen.due-date.one-year",
} as const satisfies Readonly<Record<RuleTime["units"], WordKey>>;
const amountSaid = ({ amount, units }: RuleTime): View =>
  amount === 1 ? said(ONE[units]) : together(figure(amount), space, said(codeWord("instance", units)));
/** Which days count, where that is said. */
const countSaid = (time: RuleTime | null): ViewPart =>
  time === null || time.count === null ? null : [called(", "), said(codeWord("instance", time.count))];
const startSaid = ({ start, office }: RuleStart): View =>
  together(said(codeWord("instance", start)), office === null ? null : called(` (${office.role}, ${office.body})`));
/** How its text changes from a later day; the amount it then has is in the units it has now. */
const changeSaid = ({ from, amount, count }: RuleChange, time: RuleTime | null): View =>
  together(
    said("screen.due-date.rule-from"),
    space,
    day(from),
    called(": "),
    ...(time === null || (amount === null && count === null)
      ? [said("screen.due-date.rule-changes")]
      : [amountSaid({ ...time, amount: amount ?? time.amount }), countSaid({ ...time, count: count ?? time.count })]),
  );

const daysSaid = (days: NonNullable<DeadlineRule["onlyOn"]>): View =>
  together(joined(days.map((one) => said(codeWord("instance", one)))));

const DIFFER = (): View => undetermined(said("screen.subject.places-differ"));
/** What one place says of something, by the place's name, with how current that is. */
const placeSays = ({ held, language }: Told, basis: PlaceBasis, says: View): View =>
  paragraph(placeNamed(held, basis.profile), called(": "), says, space, howCurrent([basis], language));

/** A fact of a rule on which the places differ: that they do, and what each says. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
function differing(to: Told, { time }: DeadlineRule, given: RuleDifference): View {
  const told = <T>(places: readonly PlaceSays<T>[], saying: (says: T) => View): View =>
    layout(
      "stack",
      paragraph(said(codeWord("instance", given.fact)), called(": "), DIFFER()),
      ...places.map((one) => placeSays(to, one, saying(one.says))),
    );
  switch (given.fact) {
    case "label":
    case "else":
      return told(given.places, called);
    case "time":
      return told(given.places, (one) => together(amountSaid(one), countSaid(one)));
    case "direction":
    case "binds":
      return told<(typeof given.places)[number]["says"]>(given.places, (code) => said(codeWord("instance", code)));
    case "counted_from":
      return told(given.places, startSaid);
    case "weekdays":
      return told(given.places, daysSaid);
    case "change":
      return told(given.places, (change) =>
        together(changeSaid(change, time), space, cited(change.citation, change.bases, to.language)),
      );
  }
}

/** One rule on how long an office has. A fact on which the places differ is undetermined, with what each says beneath, and
 *  one none of them gives is said not to be given. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function ruleRow(rule: DeadlineRule, to: Told): View {
  const { time, direction, countedFrom, onlyOn, binds, changes, citation, bases, withheld, label } = rule;
  const unsaid = (fact: RuleDifference["fact"]): View =>
    withheld.some((one) => one.fact === fact) ? DIFFER() : said("screen.due-date.rule-unsaid");
  const more = [
    ...(changes === null
      ? []
      : [
          paragraph(
            changeSaid(changes, time),
            called(" · "),
            quiet(cited(changes.citation, changes.bases, to.language)),
          ),
        ]),
    ...withheld.map((given) => differing(to, rule, given)),
  ];
  return row({
    key: rule.rule,
    words: [
      strong(time === null ? unsaid("time") : amountSaid(time)),
      space,
      direction !== null && countedFrom !== null
        ? [said(codeWord("instance", direction)), space, startSaid(countedFrom)]
        : [
            [said(codeWord("instance", "direction")), called(": ")],
            direction === null ? unsaid("direction") : said(codeWord("instance", direction)),
            [called(" · "), said(codeWord("instance", "counted_from")), called(": ")],
            countedFrom === null ? unsaid("counted_from") : startSaid(countedFrom),
          ],
      countSaid(time),
      onlyOn === null ? null : [called(", "), said("screen.due-date.rule-only-on"), space, daysSaid(onlyOn)],
      label === null ? null : called(` (${label})`),
      // Under this heading it is the office that has to answer, unless something else is said.
      binds === "body"
        ? null
        : [
            called(" · "),
            said(codeWord("instance", "binds")),
            called(": "),
            binds === null ? unsaid("binds") : said(codeWord("instance", binds)),
          ],
    ],
    beneath: cited(citation, bases, to.language),
    ...(more.length > 0 && { says: layout("stack", ...more) }),
  });
}

// ---- what to ask, and what to expect ----

type ProfileGuide = Extract<Extract<ProcedureGuides["profiles"], { readonly state: "held" }>["guide"], { given: true }>;
type Route = ProfileGuide["value"]["items"][number];

/** A route by what to do, what to expect of it, after which answer it comes, and its law. */
const routeRow = ({ route, expect, citation, after }: Route, nth: number): View =>
  row({
    key: String(nth),
    words: strong(called(route)),
    beneath: [
      expect === null ? null : [said(codeWord("guides", "expect")), called(": "), called(expect)],
      after.length === 0 ? null : [said(codeWord("guides", "after")), called(": "), joined(after.map(outcomeNamed))],
      called(citation),
    ].map((one) => (one === null ? null : together(...[one].flat()))),
  });
const OUTCOMES = ["granted", "denied", "partial", "reversed", "affirmed", "none_stated"] as const;
const outcomeNamed = (outcome: string): View => {
  const known = OUTCOMES.find((one) => one === outcome);
  return known === undefined ? called(outcome) : said(codeWord("action-keeping", known));
};

/** What the places give of how one goes about it: the steps; that it follows no set procedure; what each says where they
 *  differ; or that they give no steps. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function guideShown({ profiles }: ProcedureGuides, to: Told): View {
  if (profiles.state === "none_needed") return layout("note", said("screen.help-records-requests.no-procedure"));
  const [guides, says] =
    profiles.state === "held"
      ? [[profiles.guide], []]
      : profiles.state === "undetermined"
        ? [profiles.guides, profiles.says]
        : [[], []];
  const steps = guides.flatMap((one) => (one.given ? [one.value] : []));
  return together(
    profiles.state === "undetermined" ? layout("note", DIFFER()) : null,
    ...says.map((one) =>
      placeSays(
        to,
        one,
        said(
          one.procedure === "none"
            ? "screen.help-records-requests.follows-none"
            : "screen.help-records-requests.follows",
        ),
      ),
    ),
    steps.length === 0 && says.length === 0
      ? layout("note", said("screen.help-records-requests.no-guide"))
      : together(
          ...steps.map(({ items, bases }) =>
            together(
              // Where the places differ each one's steps stand under its name.
              guides.length > 1
                ? layout("note", joined(bases.map(({ profile }) => placeNamed(to.held, profile))))
                : null,
              layout("sheet", ...items.map(routeRow)),
              layout(
                "small",
                howCurrent(bases, to.language),
                ...bases.flatMap(({ confirmBy }) =>
                  confirmBy === null
                    ? []
                    : [space, said("screen.help-records-requests.confirm-by"), space, day(confirmBy), called(".")],
                ),
              ),
            ),
          ),
        ),
  );
}

// ---- the page ----

/** The laws of a kind, each by its citation. Where and when each was read is in no answer, which is said. */
// canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
const lawsOf = ({ laws }: Kind): View =>
  laws.length === 0
    ? layout("note", said("screen.help-records-requests.no-law"))
    : layout(
        "sheet",
        ...laws.map(({ name, citation, binds }) =>
          row({
            key: name,
            words: strong(called(name)),
            beneath: [called(citation), undetermined(said("screen.help-records-requests.law-untold"))],
            says: together(
              said(codeWord("instance", "binds")),
              called(": "),
              binds === null ? said("screen.due-date.rule-unsaid") : called(binds),
            ),
          }),
        ),
      );

/** What the places give of one kind of request: for the kind a team usually makes, and apart for any other. */
function kindShown(kind: Kind, guide: Reading<ProcedureGuides> | undefined, rules: Reads["rules"], to: Told): View {
  const those = rules.rules.filter(isOf(kind));
  // A rule that shares its name with one for something else is passed over, and only where it stands is told.
  const passed = rules.rules.flatMap(({ passedOver }) => passedOver.filter(isOf(kind)));
  const label = those.map(({ appliesTo }) => (appliesTo.what === "action_kind" ? appliesTo.label : null)).at(0) ?? null;
  return section({ thing: label === null ? said("screen.help-records-requests.a-request") : called(label) }, [
    subsection("screen.help-records-requests.laws", lawsOf(kind)),
    subsection(
      "screen.help-records-requests.time",
      those.length + passed.length === 0 ? layout("note", said("screen.help-records-requests.no-time")) : null,
      those.length === 0 ? null : layout("sheet", ...those.map((one) => ruleRow(one, to))),
      ...passed.map(({ citation, bases }) =>
        layout(
          "note",
          said("screen.help-records-requests.time-passed-over"),
          space,
          cited(citation, bases, to.language),
        ),
      ),
    ),
    subsection(
      "screen.help-records-requests.steps",
      state(guide ?? { is: "waiting" }, (given) => guideShown(given, to)),
    ),
  ]);
}

const given = (rules: Reads["rules"], { given: kinds, each: guides }: Reads["kinds"], to: Told): View =>
  kinds.length === 0 || rules.places.length === 0
    ? nothingFrom(rules.places, "screen.help-records-requests.no-place", "screen.help-records-requests.nothing")
    : together(
        ...kinds.map((kind, nth) => kindShown(kind, guides[nth], rules, to)),
        // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
        layout("note", said("screen.help-records-requests.current-means")),
      );

// canon:kchttq — Help: How a records request works
// canon:7gxsvz — Civicsmith's own words never name a city, county or state
export const recordsRequests: Screen<Reads, Record<never, never>> = {
  id: "help-records-requests",
  at: AT.recordsRequests,
  frame: "working",
  title: "screen.help-records-requests.title",
  place: "projects",
  memory: {},
  asks: (): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    rules: look(OPS.deadlineRules, {}),
    kinds: each(kindsAsked(), (kinds) =>
      kinds.map(({ kind }) => look(OPS.procedureGuides, { action: kind, own: false, after: null, limit: 1 })),
    ),
    held: look(OPS.heldPlaces, {}),
  }),
  draw: ({ readings, liking }) =>
    together(
      heading(
        "screen.help-records-requests.purpose",
        "screen.help-records-requests.title",
        said("screen.help-records-requests.says"),
      ),
      state(readings.rules, (rules) =>
        state(readings.kinds, (kinds) => given(rules, kinds, { held: readings.held, language: liking.language })),
      ),
      section("screen.help-records-requests.unknown", [
        list([
          said("screen.help-records-requests.unknown-portal"),
          said("screen.help-records-requests.unknown-cost"),
          said("screen.help-records-requests.unknown-help"),
        ]),
        layout("note", said("screen.help-records-requests.unknown-says")),
        layout("links", link(`/${AT.elsewhere.join("/")}`, said("screen.places.elsewhere"))),
      ]),
      section("screen.help-records-requests.does", layout("note", said("screen.help-records-requests.does-says"))),
    ),
};
