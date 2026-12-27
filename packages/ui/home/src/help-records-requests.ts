// Help: how a records request works, by what the rules of the team's places give: the laws a request is made under, what
// to ask for and what to expect, and how long an office has, each with its source. What they don't give is said not to be
// known here, and is never filled in from what is usual.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { DeadlineRule, RuleChange, RuleStart, RuleTime } from "@civicsmith/kernel-instance";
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
import { howCurrent, nothingFrom } from "./from-places.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, joined, space } from "./parts.ts";

type Kind = Answer<"actionKinds">["kinds"][number];
type Reads = {
  readonly rules: Answer<"deadlineRules">;
  readonly kinds: { readonly given: readonly Kind[]; readonly each: readonly Reading<ProcedureGuides>[] };
};

/** The kinds of action that ask for records: those under a records law that are themselves a way to find something out. */
const kindsAsked = (): Ask<readonly Kind[]> =>
  taken(look(OPS.actionKinds, { office: null }), ({ kinds }) =>
    kinds.filter(({ laws, evidenceSeeking }) => laws.length > 0 && evidenceSeeking),
  );
const isOf =
  ({ kind }: Kind) =>
  ({ appliesTo }: DeadlineRule): boolean =>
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

/** One rule on how long an office has. A fact on which the places differ is undetermined, and one none of them gives is
 *  said not to be given. */
// canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function ruleRow(rule: DeadlineRule, language: string): View {
  const { time, direction, countedFrom, binds, changes, citation, bases, withheld, label } = rule;
  const unsaid = (fact: "time" | "counted_from" | "binds"): View =>
    withheld.some((one) => one.fact === fact)
      ? undetermined(said("screen.subject.places-differ"))
      : said("screen.due-date.rule-unsaid");
  return row({
    key: rule.rule,
    words: [
      strong(time === null ? unsaid("time") : amountSaid(time)),
      space,
      countedFrom === null || direction === null
        ? [said(codeWord("instance", "counted_from")), called(": "), unsaid("counted_from")]
        : [said(codeWord("instance", direction)), space, startSaid(countedFrom)],
      countSaid(time),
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
    beneath: cited(citation, bases, language),
    ...(changes !== null && {
      says: together(changeSaid(changes, time), called(" · "), quiet(cited(changes.citation, changes.bases, language))),
    }),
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

function guideShown({ profiles }: ProcedureGuides, language: string): View {
  const guides =
    profiles.state === "held" ? [profiles.guide] : profiles.state === "undetermined" ? profiles.guides : [];
  const told = guides.flatMap((one) => (one.given ? [one.value] : []));
  return together(
    profiles.state === "undetermined" ? layout("note", undetermined(said("screen.subject.places-differ"))) : null,
    told.length === 0
      ? layout("note", said("screen.help-records-requests.no-guide"))
      : together(
          ...told.map(({ items, bases }) =>
            together(
              layout("sheet", ...items.map(routeRow)),
              layout(
                "small",
                howCurrent(bases, language),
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

const lawsOf = ({ laws }: Kind): View =>
  layout(
    "sheet",
    ...laws.map(({ name, citation, binds }) =>
      row({
        key: name,
        words: strong(called(name)),
        beneath: called(citation),
        says: together(
          said(codeWord("instance", "binds")),
          called(": "),
          binds === null ? said("screen.due-date.rule-unsaid") : called(binds),
        ),
      }),
    ),
  );

/** What the places give of one kind of request: for the kind a team usually makes, and apart for any other. */
function kindShown(
  kind: Kind,
  guide: Reading<ProcedureGuides> | undefined,
  rules: Reads["rules"],
  language: string,
): View {
  const those = rules.rules.filter(isOf(kind));
  const label = those.map(({ appliesTo }) => (appliesTo.what === "action_kind" ? appliesTo.label : null)).at(0) ?? null;
  return section({ thing: label === null ? said("screen.help-records-requests.a-request") : called(label) }, [
    subsection("screen.help-records-requests.laws", lawsOf(kind)),
    subsection(
      "screen.help-records-requests.time",
      those.length === 0
        ? layout("note", said("screen.help-records-requests.no-time"))
        : layout("sheet", ...those.map((one) => ruleRow(one, language))),
    ),
    subsection(
      "screen.help-records-requests.steps",
      state(guide ?? { is: "waiting" }, (given) => guideShown(given, language)),
    ),
  ]);
}

const given = (rules: Reads["rules"], { given: kinds, each: guides }: Reads["kinds"], language: string): View =>
  kinds.length === 0
    ? nothingFrom(rules.places, "screen.help-records-requests.no-place", "screen.help-records-requests.nothing")
    : together(
        ...kinds.map((kind, nth) => kindShown(kind, guides[nth], rules, language)),
        // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
        layout("note", said("screen.subject.current-all-means")),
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
  }),
  draw: ({ readings, liking }) =>
    together(
      heading(
        "screen.help-records-requests.purpose",
        "screen.help-records-requests.title",
        said("screen.help-records-requests.says"),
      ),
      state(readings.rules, (rules) => state(readings.kinds, (kinds) => given(rules, kinds, liking.language))),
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
