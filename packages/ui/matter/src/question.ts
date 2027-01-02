// One question that a rule turns on: what it asks, in the law's words; how the documents read; everything laid before it
// and what is still to be looked at; the other sums of money; and what was left out. Beside each stands what a member may do
// with it.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  day,
  fold,
  layout,
  list,
  origin,
  type Phrase,
  paragraph,
  row,
  said,
  strong,
  subsection,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  daysSaid,
  foundFor,
  isOneWay,
  naming,
  type Of,
  type Read,
  readingOf,
  waysShown,
  whyCodes,
  whyWord,
} from "./answer-shown.ts";
import { dateShown } from "./dates.ts";
import { handedForm, handedShown, mayAgreeTo } from "./handed.ts";
import { layFound, layingForm, layingPresses, layThis, mendingPress } from "./laying.ts";
import { mayLay, questionPlace } from "./laying-seen.ts";
import { leavingDocument, leavingLaid, leavingOutForm } from "./leaving-out.ts";
import { beginningFrom, carryingOn, lookingForm, lookingPress } from "./looking.ts";
import { documentsFound } from "./matter-seen.ts";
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
  readsOf,
  ruleKey,
  workedOut,
} from "./rule-seen.ts";
import { sumsForm, sumsShown } from "./sums.ts";
import { isTelling } from "./telling-seen.ts";
import { documentNamed, type Piece, pieceShown, plain } from "./things.ts";

// ---- how it reads ----

/** Why it isn't known, in full; one that no document can answer says that nobody answers it, and how it can be read. */
function whyNotKnown({ rule, question: asked }: Of, read: Read): readonly View[] {
  const { form, question } = asked;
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
  return whyCodes(read, asked);
}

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
    look.listed.length === 0 || form.record?.listed === null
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
            // Of a record that is one file the day says only when it was looked through.
            form.record?.listed === null
              ? documentNamed(things, String(paper.document))
              : together(day(on), called(" – "), documentNamed(things, String(paper.document))),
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
/** Presses beside each other, or nothing where none is offered. */
function actsOf(...all: readonly (View | null)[]): View | null {
  const offered = all.filter((one) => one !== null);
  return offered.length === 0 ? null : layout("acts", ...offered);
}
/** One thing laid: what it is and by whom it was laid; whether it counts; its own words; and, unless it was left out, the
 *  ways to set it right or to leave it out. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function laidShown(of: Of, laid: Laid, isLeftOut = false): View {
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
      isLeftOut ? null : handedShown(of, laid),
      isLeftOut ? null : actsOf(mendingPress(of, laid), carryingOn(of, laid), leavingLaid(of, laid)),
    ),
  });
}
/** The days at one end that a writing of the record's keeper doesn't speak of; and, where they are the last of those asked
 *  for and the question isn't answered, what to ask the office for, by which that day would count. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
const lackingShown = ({ from, to, last }: NonNullable<Read["gave"][number]["lacks"]>, isOpen: boolean): View =>
  paragraph(
    ...(from === to
      ? [said("screen.matter.doesnt-cover"), space, day(from)]
      : [
          ...[said("screen.matter.doesnt-cover-from"), space, day(from), space],
          ...[said("screen.matter.doesnt-cover-to"), space, day(to)],
        ]),
    called(". "),
    ...(last && isOpen ? [said("screen.matter.ask-with-day"), space, day(to), called(".")] : []),
  );
/** Why something laid gave no answer, with the sentences that a person has to read; or that another counts before it.
 *  Nothing of it is told where how the rule reads is withheld. */
function countedAs({ rule, question }: Of, { laid }: Laid): readonly View[] {
  const read = readsOf(rule, question);
  if (read === null) return [];
  const gave = read.gave.filter(({ by }) => by === String(laid));
  const unread = gave.flatMap(({ sentences: all }) => all);
  return [
    ...gave.flatMap(({ why, lacks }) => [
      paragraph(
        said("screen.matter.gave-nothing"),
        space,
        said(whyWord(why, { laid: question.laid, reads: { ...read, gave } })),
      ),
      ...(lacks === undefined ? [] : [lackingShown(lacks, read.reads === "not_known")]),
    ]),
    ...(unread.length === 0
      ? []
      : [layout("note", said("screen.matter.read-by-eye")), ...unread.map((one) => layout("passage", written(one)))]),
    ...(read.outranked.includes(String(laid)) ? [paragraph(said("screen.matter.outranked"))] : []),
  ];
}

// ---- what is beside it ----

/** The documents tied to the act that nobody has looked at for this question. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function unreadShown(of: Of): View | null {
  const {
    view,
    known: { things },
    rule,
    question,
  } = of;
  const { unread } = question;
  const key = listKey(rule, question, "unread");
  return unread.length === 0
    ? null
    : together(
        strong(said("screen.matter.not-looked-at")),
        layout(
          "sheet",
          ...firstOf(unread, key, view.memory.whole).map((document) =>
            row({
              key: `unread-${document}`,
              words: documentNamed(things, String(document)),
              beneath: foundFor(of).says(String(document)),
              says: actsOf(layThis(of, String(document)), leavingDocument(of, String(document))),
            }),
          ),
        ),
        theRest(unread, key, view),
      );
}
/** What the comparison found for the question that nobody has brought to it, each with the way to bring it. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function foundShown(of: Of): View | null {
  const {
    view,
    known: { things },
    rule,
    question,
  } = of;
  const { all } = foundFor(of);
  const key = listKey(rule, question, "found");
  return all.length === 0
    ? null
    : together(
        strong(said("screen.matter.comparison-found")),
        layout(
          "sheet",
          ...firstOf(all, key, view.memory.whole).map((found, nth) => {
            const { lays, drafted } = found;
            return row({
              key: `found-${nth}`,
              words:
                lays.lays === "look"
                  ? said(codeWord("norm-answers", lays.lays))
                  : pieceShown(things, plain(lays.shows)),
              beneath: line(
                drafted === null ? null : origin({ by: "machine" }),
                said("screen.matter.found-not-counted"),
              ),
              says: layout(
                "stack",
                lays.lays === "look"
                  ? list([...new Set(documentsFound(lays))].map((document) => documentNamed(things, document)))
                  : null,
                actsOf(layFound(of, found)),
              ),
            });
          }),
        ),
        theRest(all, key, view),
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
              ...("laid" in what ? [laidShown(of, what.laid, true)] : []),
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
                  "laid" in what ? actsOf(beginningFrom(of, what.laid)) : null,
                ),
              }),
            ],
          ),
        ),
        theRest(leftOut, key, view),
      );
}

// ---- what a member may do ----

/** The form that is open for a question, where it stands: whichever of them it is. */
export function questionForm(of: Of, place: string): View | null {
  const { open } = of.view.memory;
  if (open === null || isTelling(open) || open.place !== place || mayLay(of) === null) return null;
  switch (open.does) {
    case "lay":
      return layingForm(of, open);
    case "look":
      return lookingForm(of, open);
    case "leave":
      return leavingOutForm(of, open);
    case "sums":
      return sumsForm(of, open);
    case "handed":
      return handedForm(of, open);
    case "ask":
      return null;
  }
}
/** The ways to bring something to a question. */
export const waysToLay = (of: Of, place: string): readonly View[] =>
  [...layingPresses(of, place), lookingPress(of, place)].filter((one) => one !== null);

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

/** Whether something in a question waits for this reader: a paper that another member vouched for, to which they may agree.
 *  Of a rule whose answers are withheld nothing tells which question is concerned, so that isn't told either. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export const waitsIn = (of: Of): boolean =>
  !isWithheld(of.rule) && of.question.laid.some((laid) => mayAgreeTo(of, laid));
/** One question whole. One that isn't known stands open, and so does one in which something waits for the reader, which its
 *  title says; each other folds, and so does every question of a rule whose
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
  const place = questionPlace(rule, question);
  const asked = askedFor(question);
  const isAnswerable = question.form.takes !== "judgment" && question.form.takes !== "open";
  // What folds says yes or no in its title already.
  const reading = read?.reads === "yes" || read?.reads === "no" ? null : readingOf(read);
  // It stands beneath the question and not in it, so that no change of how it reads folds away what is being written.
  const form = questionForm(of, place);
  const body = layout(
    "stack",
    reading === null && asked === null ? null : paragraph(line(reading === null ? null : strong(reading), asked)),
    ...(read === null || read.reads !== "not_known" ? [] : whyNotKnown(of, read).map((one) => paragraph(one))),
    ...lawSays(of),
    read?.reads === "not_known" && isOneWay(read) ? paragraph(said("screen.matter.would-read-sure")) : null,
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
    foundShown(of),
    actsOf(...waysToLay(of, place)),
    sumsShown(of),
    leftOutShown(of),
    question.removed === null || isWithheld(rule)
      ? null
      : small(naming("screen.matter.laid-removed", dateShown(question.removed))),
  );
  const title: Exclude<Phrase, string> =
    read === null || read.reads === "not_known"
      ? { key: "screen.matter.question", values: { asks } }
      : { key: "screen.matter.question-reads", values: { asks, reads: { key: `screen.matter.reads-${read.reads}` } } };
  if (waitsIn(of)) {
    const wanted = { key: "screen.matter.handed-wanted" } as const;
    return together(
      subsection({ key: "screen.matter.question-waits", values: { question: title, wanted } }, body),
      form,
    );
  }
  if (read?.reads === "not_known") return together(subsection(title, body), form);
  return together(fold(`question ${ruleKey(rule)} ${question.question}`, title, body), form);
}
