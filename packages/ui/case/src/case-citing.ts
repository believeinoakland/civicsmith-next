// What a sentence of a draft, or a person it names, rests on: each cite by its name and by which copy it is pinned to, and
// choosing what to cite.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import type { DraftSentence } from "@civicsmith/slice-case-drafts";
import {
  called,
  field,
  fold,
  type Given,
  gap,
  identifier,
  layout,
  moment,
  type Phrase,
  said,
  tag,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { outcomeCalled } from "./case-outcomes.ts";
import {
  type CaseView,
  chosenOf,
  contradictionsIn,
  type Draft,
  documentHere,
  documentsHeld,
  findingHere,
  type Leg,
  looksIn,
  outcomesIn,
  questionsRead,
  targetOf,
  workedQuestion,
} from "./case-seen.ts";
import { asked, choicesOf, documentAmong, line, sentences, space, valueIn, worldTime } from "./parts.ts";
import { chosenRules } from "./rules-seen.ts";
import { actCited } from "./rules-stated.ts";

export type CiteShown = DraftSentence["cites"][number];
/** A cite as a draft holds it, without the marks its ids carry. */
type Plain =
  | { readonly to: "finding"; readonly question: string }
  | { readonly to: "leg"; readonly question: string; readonly leg: string }
  | { readonly to: "material"; readonly document: string; readonly capture: string | null }
  | { readonly to: "calculation"; readonly calculation: string }
  | { readonly to: "timeline"; readonly occurrence: string }
  | { readonly to: "action"; readonly action: string }
  | { readonly to: "determination"; readonly determination: string }
  | { readonly to: "outcome"; readonly carried: string }
  | { readonly to: "level"; readonly level: "meaning" | "content" | "documents" | "internet" }
  | { readonly to: "look"; readonly look: string }
  | { readonly to: "exclusion"; readonly key: string }
  | { readonly to: "lens"; readonly statement: { readonly set: string; readonly statement: string } }
  | { readonly to: "contradiction"; readonly contradiction: string }
  | { readonly to: "previous_edition" };
const isUnseen = (cite: CiteShown): cite is Extract<CiteShown, { unseen: true }> => "unseen" in cite;

/** The levels a search runs at, from the first to the last. */
export const LEVELS = ["meaning", "content", "documents", "internet"] as const;

/** A calculation by what it works out, as its own page is headed, and its id, by which two of one question are told apart. */
// canon:yh42e8 — A result carries its ids and its full provenance, not ids alone
function calculationCited(view: CaseView, id: string): View {
  const asks = workedQuestion(view, id);
  return line(said(codeWord("case-drafts", "calculation")), asks === null ? null : written(asks), identifier(id));
}

type Look = ReturnType<typeof looksIn>[number];
/** What a search was for, in the words it was asked in; or, of one that has no words here, that it has none and why, and
 *  for what it was made. */
// canon:arfq6z — What each level's looks record
function lookedFor(view: CaseView, { subject, authority }: Look): View {
  const document = (id: unknown): View => documentHere(view, String(id));
  const untold = (why: Phrase): View => {
    const madeFor =
      authority.kind === "extraction" || authority.kind === "link" || authority.kind === "capture"
        ? authority.document
        : null;
    return line(
      said(why),
      together(
        said("screen.case.look-made-for"),
        space,
        said(codeWord("looks", authority.kind)),
        ...(madeFor === null ? [] : [called(": "), document(madeFor)]),
      ),
    );
  };
  switch (subject.kind) {
    case "address":
      return subject.address === null
        ? untold(subject.withheld ? "screen.case.look-words-held" : "screen.case.look-words-gone")
        : called(subject.address);
    case "cut_address":
      return called(subject.address);
    case "described":
    case "lead":
      return subject.words === null ? untold("screen.case.look-words-gone") : written(subject.words);
    case "reference":
      return subject.reference === null
        ? subject.membersOnly
          ? gap("withheld")
          : line(
              said(subject.withheld ? "screen.case.look-words-held" : "screen.case.look-words-gone"),
              document(subject.document),
            )
        : line(written(subject.reference), document(subject.document));
    case "passage":
      return line(said(codeWord("looks", "passage")), document(subject.passage.document));
    case "entity":
      return thing({
        ...{ kind: "entity", id: String(subject.entity), name: said(codeWord("looks", "entity")) },
        card: [said(codeWord("looks", "entity"))],
      });
    // A search of the open web keeps none of its words.
    case "web_search":
      return untold("screen.case.look-words-none");
    default:
      return said(codeWord("looks", subject.kind));
  }
}

/** Something a finding rests on, by what it is. */
export function legNamed(view: CaseView, leg: Pick<Leg, "target">): View {
  const target = targetOf(leg);
  switch (target.kind) {
    case "content":
      return documentAmong(documentsHeld(view), target.document);
    case "inquiry":
      return findingHere(view, target.inquiry);
    case "calculation":
      return calculationCited(view, target.calculation);
    default:
      return said(foreignCodeWord("@civicsmith/slice-basis" as never, target.kind) ?? codeWord("case-drafts", "leg"));
  }
}

/** An event by its kind and day, as far as the page has it, and its id. */
export const eventNamed = (view: CaseView, id: string): View => {
  const lanes = (valueIn(view.readings.events)?.each ?? []).flatMap((one) =>
    one.is === "read" ? [...one.value.whatTheyDid, ...one.value.whatWeDid] : [],
  );
  const event = lanes.find((one) => one.id === id);
  return event === undefined
    ? line(said(codeWord("case-drafts", "timeline")), identifier(id))
    : line(
        said(foreignCodeWord("@civicsmith/substrate-time" as never, event.kind) ?? codeWord("case-drafts", "timeline")),
        event.when === null ? said("screen.published.no-date") : worldTime(event.when),
        identifier(id),
      );
};

/** What is cited, by its name; one the reader may not see is said to be that, and nothing more of it. A document says
 *  which copy it is pinned to: the one it was cited in, or none, when which one it is can't be told. */
// canon:wjr8wm — Every reference is pinned to the capture it was made against
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function citeNamed(view: CaseView, draft: Draft, cite: CiteShown): View {
  if (isUnseen(cite)) return gap("withheld");
  const plain = cite as unknown as Plain;
  switch (plain.to) {
    case "finding":
      return findingHere(view, plain.question);
    case "leg": {
      const leg = questionsRead(view)
        .find(({ question }) => question === plain.question)
        ?.basis.legs.find((one) => one.leg === plain.leg);
      return line(
        leg === undefined ? said(codeWord("case-drafts", "leg")) : legNamed(view, leg),
        findingHere(view, plain.question),
      );
    }
    case "material":
      return together(
        documentAmong(documentsHeld(view), plain.document),
        space,
        plain.capture === null
          ? undetermined(said("screen.case.version-undetermined"))
          : tag("screen.case.pinned", { means: "screen.case.pinned-means" }),
      );
    case "calculation":
      return calculationCited(view, plain.calculation);
    case "timeline":
      return eventNamed(view, plain.occurrence);
    case "action":
      return line(said(codeWord("case-drafts", "action")), identifier(plain.action));
    case "determination":
      return line(said(codeWord("case-drafts", "determination")), actCited(view, draft, plain.determination));
    case "outcome":
      return line(said(codeWord("case-drafts", "outcome")), outcomeCalled(view, plain.carried));
    case "level":
      return line(said(codeWord("case-drafts", "level")), said(codeWord("case-facts", plain.level)));
    case "look": {
      const one = looksIn(view).find(({ id }) => id === plain.look);
      return line(
        said(codeWord("case-drafts", "look")),
        one === undefined ? null : said(codeWord("case-facts", one.level)),
        one === undefined ? null : lookedFor(view, one),
        one === undefined ? null : moment(one.at as unknown as string),
      );
    }
    case "exclusion": {
      const left = draft.parts.left_out.words?.exclusions.find(({ key }) => key === plain.key);
      return line(said(codeWord("case-drafts", "exclusion")), left === undefined ? null : written(left.what));
    }
    case "lens": {
      const lens = valueIn(view.readings.lens)?.lens;
      const held = lens?.inForce === true ? lens.statements : [];
      const one = held.find(({ set, id }) => set === plain.statement.set && id === plain.statement.statement);
      return line(said(codeWord("case-drafts", "lens")), one === undefined ? null : written(one.text));
    }
    case "contradiction":
      return line(said(codeWord("case-drafts", "contradiction")), identifier(plain.contradiction));
    case "previous_edition":
      return said(codeWord("case-drafts", "previous_edition"));
  }
}

// ---- choosing ----

/** The copy of a document that the record holds, by its fingerprint. */
const captureOf = (view: CaseView, id: string): string | null =>
  documentsHeld(view).flatMap((one) =>
    one.is === "read" && one.value.document === id ? [one.value.capture] : [],
  )[0] ?? null;

type Offered = { readonly cite: Plain; readonly words: View };
type Group = { readonly of: string; readonly label: Phrase; readonly all: readonly Offered[] };
const keyed = (cite: unknown): string => JSON.stringify(cite);

/** What there is to cite, by its kind. A document is cited in the copy its finding cites. */
function groupsOf(view: CaseView, draft: Draft): readonly Group[] {
  const { check, lens, events, actions } = view.readings;
  const named = (cite: Plain): Offered => ({ cite, words: citeNamed(view, draft, cite as unknown as CiteShown) });
  const chosen = chosenOf(draft);
  const all = questionsRead(view).flatMap(({ question, basis }) => basis.legs.map((leg) => ({ question, leg })));
  const targets = all.map(({ leg }) => targetOf(leg));
  const documents = [...new Set(targets.flatMap((one) => (one.kind === "content" ? [one.document] : [])))];
  const calculations = [...new Set(targets.flatMap((one) => (one.kind === "calculation" ? [one.calculation] : [])))];
  const inForce = valueIn(lens)?.lens;
  const explained = (draft.parts.disclosures.words ?? []).flatMap(({ of }) =>
    "contradiction" in of ? [String(of.contradiction)] : [],
  );
  const checked = valueIn(check);
  const conflicts = [...new Set([...explained, ...(checked === null ? [] : contradictionsIn(checked.given))])];
  const held = (valueIn(events)?.each ?? []).flatMap((one) =>
    one.is === "read" ? [...one.value.whatTheyDid, ...one.value.whatWeDid] : [],
  );
  return [
    {
      of: "finding",
      label: codeWord("case-document", "findings"),
      all: chosen.map((question) => named({ to: "finding", question })),
    },
    {
      of: "leg",
      label: codeWord("case-drafts", "leg"),
      all: all.map(({ question, leg }) => named({ to: "leg", question, leg: leg.leg })),
    },
    {
      of: "material",
      label: codeWord("case-document", "materials"),
      // It is pinned to the copy held as the member chooses it.
      all: documents.map((document) => ({
        cite: { to: "material", document, capture: captureOf(view, document) },
        words: documentAmong(documentsHeld(view), document),
      })),
    },
    {
      of: "calculation",
      label: codeWord("case-document", "calculations"),
      all: calculations.map((calculation) => named({ to: "calculation", calculation })),
    },
    {
      of: "timeline",
      label: codeWord("case-drafts", "timeline"),
      all: [
        ...new Map(held.filter(({ source }) => source === "time").map((one) => [one.id as string, one])).keys(),
      ].map((occurrence) => named({ to: "timeline", occurrence })),
    },
    {
      of: "action",
      label: codeWord("case-document", "actions"),
      all: (valueIn(actions)?.items ?? []).map(({ action, kind, state }) => ({
        cite: { to: "action", action },
        words: line(
          said(foreignCodeWord("@civicsmith/slice-action-keeping" as never, kind) ?? codeWord("case-drafts", "action")),
          said(
            foreignCodeWord("@civicsmith/slice-action-keeping" as never, state) ?? codeWord("case-drafts", "action"),
          ),
          identifier(action),
        ),
      })),
    },
    {
      of: "determination",
      label: codeWord("case-document", "determinations"),
      // Of any other act the case states nothing, and a sentence that cited it would be refused.
      all: [...new Set(chosenRules(draft).map(({ determination }) => determination))].map((determination) =>
        named({ to: "determination", determination }),
      ),
    },
    {
      of: "outcome",
      label: codeWord("case-document", "outcomes"),
      all: outcomesIn(view)
        .filter(({ holds }) => holds)
        .map(({ carried }) => named({ to: "outcome", carried })),
    },
    {
      of: "level",
      label: codeWord("case-document", "searched"),
      all: LEVELS.map((level) => named({ to: "level", level })),
    },
    {
      of: "look",
      label: codeWord("case-drafts", "look"),
      all: looksIn(view).map(({ id }) => named({ to: "look", look: id })),
    },
    {
      of: "exclusion",
      label: codeWord("case-document", "exclusions"),
      all: (draft.parts.left_out.words?.exclusions ?? []).map(({ key }) => named({ to: "exclusion", key })),
    },
    {
      of: "lens",
      label: codeWord("case-drafts", "lens"),
      all: (inForce?.inForce === true ? inForce.statements : []).map(({ set, id }) =>
        named({ to: "lens", statement: { set, statement: id } }),
      ),
    },
    {
      of: "contradiction",
      label: codeWord("case-document", "contradictions"),
      all: conflicts.map((contradiction) => named({ to: "contradiction", contradiction })),
    },
    {
      of: "previous",
      label: codeWord("case-drafts", "previous_edition"),
      all: draft.stands.as === "next_edition" ? [named({ to: "previous_edition" })] : [],
    },
  ];
}

/** What a cite the reader may not see is ticked by, before its place among the cites. */
const HIDDEN = "hidden:";

/** Choosing what something rests on: what it cites now, each still ticked until the member unticks it, and what else
 *  there is. `cites` are those it had as the member began. One they may not see stays what it was unless they take it out,
 *  and is given back by where the entry `stands` now, with its cites; `keeps` is whether it stands anywhere, since
 *  without that a hidden one can't be named. `only`: the kinds of thing it may rest on, where not every one may. */
export function citesField(
  view: CaseView,
  draft: Draft,
  name: string,
  cites: readonly CiteShown[],
  keeps: boolean,
  only: readonly Plain["to"][] | null = null,
) {
  const { readings } = view;
  const now = cites.flatMap((cite, place) =>
    isUnseen(cite) && !keeps
      ? []
      : [{ value: isUnseen(cite) ? `${HIDDEN}${place}` : keyed(cite), words: citeNamed(view, draft, cite) }],
  );
  const isThere = new Set(now.map(({ value }) => value));
  const groups = groupsOf(view, draft)
    .filter(({ of }) => only === null || only.some((one) => one === of))
    .map((group) => ({ ...group, all: group.all.filter(({ cite }) => !isThere.has(keyed(cite))) }))
    .filter(({ all }) => all.length > 0);
  const read = choicesOf(
    [readings.questions, chosenOf(draft).length > questionsRead(view).length],
    [readings.events, false],
    [
      readings.looks,
      (valueIn(readings.looks)?.each ?? []).some((one) => one.is !== "read" || one.value.entries.next !== null),
    ],
    [readings.actions, (valueIn(readings.actions)?.next ?? null) !== null],
    ...(draft.stands.as === "next_edition" ? ([[asked(readings.outcomes), false]] as const) : []),
  );
  return {
    shown: layout(
      "stack",
      now.length === 0
        ? null
        : field({
            name: `${name}-now`,
            label: "screen.case.cites-now",
            help: "screen.case.cites-now-help",
            takes: { any: now },
            choices: "plain",
            held: now.map(({ value }) => value),
          }),
      fold(
        `${name}-more`,
        "screen.case.cite-more",
        layout(
          "stack",
          ...groups.map(({ of, label, all }) =>
            field({
              name: `${name}-${of}`,
              label,
              takes: { any: all.map(({ cite, words }) => ({ value: keyed(cite), words })) },
              choices: "plain",
            }),
          ),
          read.instead ?? read.beside,
        ),
      ),
    ),
    chosen: ({ ticked }: Given, stands: { readonly at: number; readonly cites: readonly CiteShown[] } | null) => {
      const held = ticked(`${name}-now`);
      // Where the entry's own cites were changed since, which hidden one is which can't be told, and all of them stay.
      const isSame = stands !== null && keyed(stands.cites) === keyed(cites);
      const kept = (stands?.cites ?? []).flatMap((cite, place) =>
        isUnseen(cite) && (!isSame || held.includes(`${HIDDEN}${place}`))
          ? [{ keep: { in: stands?.at ?? 0, cite: place } }]
          : [],
      );
      return [
        ...kept,
        ...[
          ...held.filter((value) => !value.startsWith(HIDDEN)),
          ...groups.flatMap(({ of }) => ticked(`${name}-${of}`)),
        ].map((value) => JSON.parse(value) as unknown),
      ];
    },
  };
}

/** The cites of one sentence or person, in a line; that it cites nothing, where it does. */
export const citesLine = (
  view: CaseView,
  draft: Draft,
  cites: readonly CiteShown[],
  none: Phrase | null,
  leads: Phrase = "screen.case.rests-on",
): View | null =>
  cites.length === 0
    ? none === null
      ? null
      : said(none)
    : sentences(
        said(leads),
        together(
          ...cites.flatMap((cite, at) =>
            at === 0 ? [citeNamed(view, draft, cite)] : [called("; "), citeNamed(view, draft, cite)],
          ),
        ),
      );
