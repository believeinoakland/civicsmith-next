// One question that a rule turns on: what it asks, in the law's words; how the documents read; everything laid before it
// and what is still to be looked at; the other sums of money; and what was left out.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  type FactShown,
  fold,
  layout,
  list,
  origin,
  type Phrase,
  paragraph,
  row,
  said,
  sideBySide,
  strong,
  subsection,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { dateShown } from "./dates.ts";
import { figureText } from "./figures.ts";
import type { Known, MatterView } from "./matter-seen.ts";
import { byWhom, firstOf, joined, line, sentences, small, space, theRest, wordsOf } from "./parts.ts";
import {
  isGone,
  isWithheld,
  type Laid,
  laidIn,
  listKey,
  lookLaid,
  papersKey,
  passageLaid,
  type Question,
  type Rule,
  readsOf,
  ruleKey,
  workedOut,
} from "./rule-seen.ts";
import { documentNamed, type Piece, pieceShown, plain } from "./things.ts";

type Read = NonNullable<Question["reads"]>;
type Shown = Read["shown"][number];
/** What one question is drawn from. */
type Of = { readonly view: MatterView; readonly known: Known; readonly rule: Rule; readonly question: Question };

export const daysSaid = (days: readonly string[]): View => joined(days.map(dateShown), "; ");
/** A few words, then what they are said of. */
const naming = (words: Phrase, ...of: readonly (View | null)[]): View => together(said(words), space, ...of);

// ---- how it reads ----

/** How it reads: yes, no, not known, or the day it gives; nothing where that is withheld. */
// canon:8ghvb1 — Undetermined is a first-class answer
function readingOf(read: Read | null): View | null {
  if (read === null) return null;
  const given = read.shown.flatMap(({ value, day: on }) => (value !== null && "day" in value ? [value.day] : [on]));
  const days = [...new Set(given.filter((one) => one !== null))];
  return read.reads === "day_only" && days.length > 0 ? daysSaid(days) : said(`screen.matter.reads-${read.reads}`);
}
/** Why it isn't known, in full; one that no document can answer says that nobody answers it, and how it can be read. */
function whyNotKnown({ rule, question: { form, question } }: Of, read: Read): readonly View[] {
  if (form.takes === "judgment") {
    const states = workedOut(rule)?.worked.states;
    const days =
      states?.is === "no_measure" ? (states.judgments.find((one) => one.question === question)?.days ?? null) : null;
    return [
      said("screen.matter.nobody-answers"),
      ...(days === null ? [] : [said({ key: "screen.matter.days-counted", values: { days } })]),
    ];
  }
  if (form.takes === "open")
    return [said("screen.matter.left-open-by-list"), ...(form.ways.length === 0 ? [] : [list(form.ways.map(called))])];
  return [
    ...(read.why.includes("shown_both_ways") ? [said("screen.matter.both-ways")] : []),
    ...(read.why.includes("evidence_removed") ? [said("screen.matter.held-by-removal")] : []),
    ...read.why
      .filter((code) => code !== "shown_both_ways" && code !== "evidence_removed")
      .map((code) => said(codeWord("rule-questions", code))),
  ];
}

function valueRead(value: Shown["value"]): View {
  if (value === null) return said("screen.matter.record-silent");
  if ("figure" in value) return called(figureText(value.figure));
  if ("day" in value) return dateShown(value.day);
  return "words" in value ? written(value.words) : said({ key: "screen.matter.votes-read", values: value.votes });
}
/** One way that the documents show it: which answer; what was read; and under it the day, and what that is held against. */
function wayShown({ reads, value, day: on, against, by }: Shown): FactShown {
  const isDay = value !== null && "day" in value;
  const under = [
    on === null || isDay ? null : naming("screen.matter.on-day", dateShown(on)),
    against === null
      ? null
      : naming(
          "screen.matter.held-against",
          "limit" in against ? called(figureText(against.limit)) : dateShown(against.day),
        ),
    "looked" in by
      ? together(
          said("screen.matter.looked-from"),
          space,
          day(by.from),
          called(" – "),
          day(by.to),
          called(" · "),
          said({ key: "screen.matter.looked-held", values: { days: by.held } }),
        )
      : null,
  ].filter((one) => one !== null);
  return {
    name: `screen.matter.reads-${reads}`,
    value: naming("screen.matter.read-there", valueRead(value)),
    ...(under.length > 0 && { says: line(...under) }),
  };
}

/** The ways beside each other, each as wide as the next, four in one box at most: none is the first. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
const waysShown = (ways: readonly Shown[]): readonly View[] =>
  ways.flatMap((_, at) => (at % 4 === 0 ? [sideBySide(ways.slice(at, at + 4).map(wayShown))] : []));

// ---- what was laid ----

/** What the list calls a kind of document. */
function calledAs({ form: { kinds, record } }: Question, as: string): View {
  const all = [...kinds, record?.listed, record?.each, record?.keeper].flatMap((one) => one ?? []);
  return called(all.find(({ document }) => document === as)?.calls ?? as);
}
const under = ({ known: { things } }: Of, title: Phrase, pieces: readonly unknown[]): View | null =>
  pieces.length === 0
    ? null
    : together(small(said(title)), ...(pieces as readonly Piece[]).map((piece) => pieceShown(things, plain(piece))));

/** A look through a record: the papers that list its days, the paper held for each, and what was looked for. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function lookShown(of: Of, laid: Laid, look: NonNullable<ReturnType<typeof lookLaid>>): View {
  const {
    view,
    known: { things },
    question: { form },
  } = of;
  const own = (form.record?.terms ?? []).flatMap(({ own: words }) => words ?? []);
  const papers = papersKey(laid);
  return layout(
    "stack",
    form.record === null ? null : paragraph(naming("screen.matter.looked", called(form.record.calls))),
    own.length === 0 ? null : paragraph(naming("screen.matter.looked-for", joined(own.map(called), "; "))),
    under(
      of,
      "screen.matter.looked-for",
      look.terms.map(({ piece }) => piece),
    ),
    look.listed.length === 0
      ? null
      : paragraph(
          naming(
            "screen.matter.days-listed",
            joined(look.listed.map(({ document }) => documentNamed(things, String(document)))),
          ),
        ),
    look.held.length === 0
      ? null
      : list(
          firstOf(look.held, papers, view.memory.whole).map(({ day: on, of: paper }) =>
            together(day(on), called(" – "), documentNamed(things, String(paper.document))),
          ),
        ),
    theRest(look.held, papers, view),
  );
}
/** The words of a passage as it was laid: what it says, its day, the counts, its kind and its own date. */
function passageShown(of: Of, { shows, day: on, votes, of: paper }: NonNullable<ReturnType<typeof passageLaid>>): View {
  const counts =
    votes === null ? [] : [votes.inFavor, votes.against, ...(votes.present === null ? [] : [votes.present])];
  return layout(
    "stack",
    pieceShown(of.known.things, plain(shows)),
    under(of, "screen.matter.gives-day", on === null ? [] : [on]),
    under(of, "screen.matter.gives-votes", counts),
    under(of, "screen.matter.shows-kind", paper.marks),
    under(of, "screen.matter.gives-date", paper.dated === null ? [] : [paper.dated]),
  );
}
/** One thing laid: what it is and by whom it was laid; whether it counts; and its own words. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function laidShown(of: Of, laid: Laid): View {
  const {
    known: { things },
    question,
  } = of;
  const { documents, pieces, by, at, drafted, brought } = laid;
  const [passage, look] = [passageLaid(laid), lookLaid(laid)];
  const named = firstOf(isGone(laid) ? [] : documents, papersKey(laid), of.view.memory.whole).flatMap(
    ({ document, as }) =>
      document === null ? [] : [line(documentNamed(things, String(document)), calledAs(question, as))],
  );
  return row({
    key: String(laid.laid),
    mark: withIcon("document"),
    words: look !== null || named.length === 0 ? said(codeWord("norm-answers", laid.lays)) : joined(named, "; "),
    beneath: sentences(
      together(said("screen.matter.laid-by"), space, byWhom(String(by), at)),
      drafted === null ? null : origin({ by: "machine", facts: said("screen.matter.laid-drafted") }),
      brought === null
        ? null
        : thing({
            kind: "imported_case",
            id: String(brought),
            name: said("screen.matter.laid-brought"),
            card: [said("screen.matter.laid-brought")],
          }),
    ),
    says: layout(
      "stack",
      laid.is === "stands" ? null : paragraph(strong(said(codeWord("norm-answers", laid.is)))),
      ...countedAs(of, laid),
      passage !== null
        ? passageShown(of, passage)
        : look !== null
          ? lookShown(of, laid, look)
          : isGone(laid)
            ? null
            : layout("stack", ...pieces.map((piece) => pieceShown(things, plain(piece)))),
    ),
  });
}
/** Why something laid gave no answer, with the sentences that a person has to read; or that another counts before it.
 *  Nothing of it is told where how the rule reads is withheld. */
function countedAs({ rule, question }: Of, { laid }: Laid): readonly View[] {
  const read = readsOf(rule, question);
  if (read === null) return [];
  const gave = read.gave.filter(({ by }) => by === String(laid));
  const unread = gave.flatMap(({ sentences: all }) => all);
  return [
    ...gave.map(({ why }) =>
      paragraph(said("screen.matter.gave-nothing"), space, said(codeWord("rule-questions", why))),
    ),
    ...(unread.length === 0
      ? []
      : [layout("note", said("screen.matter.read-by-eye")), ...unread.map((one) => layout("passage", written(one)))]),
    ...(read.outranked.includes(String(laid)) ? [paragraph(said("screen.matter.outranked"))] : []),
  ];
}

// ---- what is beside it ----

/** The documents tied to the act that nobody has looked at for this question. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function unreadShown({ view, known: { things }, rule, question }: Of): View | null {
  const { unread } = question;
  const key = listKey(rule, question, "unread");
  return unread.length === 0
    ? null
    : together(
        strong(said("screen.matter.not-looked-at")),
        layout(
          "sheet",
          ...firstOf(unread, key, view.memory.whole).map((document) =>
            row({ key: `unread-${document}`, words: documentNamed(things, String(document)) }),
          ),
        ),
        theRest(unread, key, view),
      );
}
/** Every other sum of money in a document whose amount counts, as it stands there, and what a member said that it is. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
function sumsShown({ view, known: { things }, rule, question }: Of): View | null {
  const { sums } = question;
  const key = listKey(rule, question, "sums");
  return sums.length === 0
    ? null
    : together(
        strong(said("screen.matter.other-sums")),
        layout(
          "sheet",
          ...firstOf(sums, key, view.memory.whole).map(({ document, sum, read, said: is, by, at }, nth) =>
            row({
              key: `sum-${document}-${sum ?? `unread-${nth}`}`,
              words: line(written(read), documentNamed(things, String(document))),
              beneath:
                sum === null
                  ? said("screen.matter.sum-unread")
                  : is === null
                    ? said("screen.matter.sum-unsaid")
                    : line(
                        naming("screen.matter.sum-said", wordsOf(is)),
                        by === null || at === null ? null : byWhom(String(by), at),
                      ),
            }),
          ),
        ),
        theRest(sums, key, view),
      );
}
/** What was left out: which, why, in whose words, what shows it, and whether Civicsmith found the same. */
function leftOutShown(of: Of): View | null {
  const {
    view,
    known: { things },
    rule,
    question,
  } = of;
  const { leftOut } = question;
  const key = listKey(rule, question, "left");
  return leftOut.length === 0
    ? null
    : together(
        strong(said("screen.matter.left-out")),
        layout(
          "sheet",
          ...firstOf(leftOut, key, view.memory.whole).flatMap(
            ({ what, why, checked, says, shownBy, by, at }, nth): readonly View[] => [
              ...("laid" in what ? [laidShown(of, what.laid)] : []),
              row({
                key: `left-${nth}`,
                words:
                  "laid" in what
                    ? said(codeWord("norm-answers", why))
                    : line(documentNamed(things, String(what.document)), said(codeWord("norm-answers", why))),
                beneath: line(
                  byWhom(String(by), at),
                  said(checked ? "screen.matter.left-out-checked" : "screen.matter.left-out-word"),
                ),
                says: layout(
                  "stack",
                  paragraph(wordsOf(says)),
                  ...shownBy.map((piece) => pieceShown(things, plain(piece))),
                ),
              }),
            ],
          ),
        ),
        theRest(leftOut, key, view),
      );
}

// ---- the question ----

/** What it is asked for: whether the rule covers the act, or an exception, which is a question like any other. */
const askedFor = ({ form: { of } }: Question): View | null =>
  of.includes("excepted")
    ? said("screen.matter.an-exception")
    : of.includes("covers")
      ? said("screen.matter.covers")
      : null;
/** The words of the law that it comes from, and of which law where it isn't the rule itself. */
function lawSays({ rule: { list: by }, question }: Of): readonly View[] {
  return question.form.quotes.map(({ of, words }) =>
    together(
      small(
        of === "rule"
          ? said("screen.matter.law-says")
          : naming(
              "screen.matter.other-law-says",
              called(by?.laws.find(({ law }) => law === of.law)?.citation ?? of.law),
            ),
      ),
      layout("passage", written(words)),
    ),
  );
}

/** One question whole. One that isn't known stands open; each other folds, and so does every question of a rule whose
 *  answers are withheld, so that nothing tells which of them is concerned. That nothing was laid is said only where
 *  nothing at all is withheld of the rule. */
// canon:cyhzyr — Matter
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
export function questionShown(of: Of): View {
  const { view, rule, question } = of;
  const read = readsOf(rule, question);
  const laid = laidIn(rule, question);
  const key = listKey(rule, question, "laid");
  const { asks } = question;
  const asked = askedFor(question);
  const isAnswerable = question.form.takes !== "judgment" && question.form.takes !== "open";
  // What folds says yes or no in its title already.
  const reading = read?.reads === "yes" || read?.reads === "no" ? null : readingOf(read);
  const body = layout(
    "stack",
    reading === null && asked === null ? null : paragraph(line(reading === null ? null : strong(reading), asked)),
    ...(read === null || read.reads !== "not_known" ? [] : whyNotKnown(of, read).map((one) => paragraph(one))),
    ...lawSays(of),
    ...waysShown(read?.shown ?? []),
    read === null || read.missing.length === 0
      ? null
      : paragraph(naming("screen.matter.missing-days", daysSaid(read.missing))),
    laid.length === 0
      ? isAnswerable && !rule.withheld
        ? small(said("screen.matter.nothing-laid"))
        : null
      : together(
          strong(said("screen.matter.laid")),
          layout("sheet", ...firstOf(laid, key, view.memory.whole).map((one) => laidShown(of, one))),
          theRest(laid, key, view),
        ),
    unreadShown(of),
    sumsShown(of),
    leftOutShown(of),
    question.removed === null || isWithheld(rule)
      ? null
      : small(naming("screen.matter.laid-removed", dateShown(question.removed))),
  );
  if (read?.reads === "not_known") return subsection({ key: "screen.matter.question", values: { asks } }, body);
  const title: Phrase =
    read === null
      ? { key: "screen.matter.question", values: { asks } }
      : { key: "screen.matter.question-reads", values: { asks, reads: { key: `screen.matter.reads-${read.reads}` } } };
  return fold(`question ${ruleKey(rule)} ${question.question}`, title, body);
}
