// Looking through a record for something that it may say nothing of: the papers that list its days, the paper held for each
// of them, and the words that are looked for. It begins from the search that stands, with all that this holds.

import {
  act,
  called,
  day,
  field,
  form,
  layout,
  origin,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  strong,
  subsection,
  type View,
} from "@civicsmith/ui-shell";
import { foundFor, naming, type Of } from "./answer-shown.ts";
import { choosingPiece, chosenRow } from "./choosing.ts";
import { choosingDocument, leavingForm, paperParts, wouldRead } from "./laying.ts";
import {
  beganOf,
  fieldOf,
  type LookingMade,
  laysOf,
  lookBegun,
  lookNamed,
  markOf,
  mayLay,
  openForm,
  type Paper,
  paperOf,
  questionPlace,
  remakeOf,
  settled,
} from "./laying-seen.ts";
import { OPS } from "./ops.ts";
import { courtBefore, firstOf, joined, line, sentences, small, theRest, valueIn } from "./parts.ts";
import { isGone, isWithheld, type Laid, lookLaid } from "./rule-seen.ts";
import { documentNamed } from "./things.ts";

type Form = NonNullable<LookingMade["form"]["record"]>;
type Term = Form["terms"][number];
type Remake = (change: Partial<LookingMade>) => void;

/** Opening the form for a search of the question's record, where the list has one. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
export function lookingPress(of: Of, place: string): View | null {
  const pair = mayLay(of);
  const { record } = of.question.form;
  return pair === null || record === null
    ? null
    : press({
        key: `look ${place}`,
        label: { key: "screen.matter.look-through", values: { record: record.calls } },
        means: "screen.matter.opens-form-means",
        does: () => {
          const from = standing(of);
          openForm(
            of.view,
            lookBegun(of, { of: pair, place }, from && lookLaid(from), { began: from && beganOf(from) }),
            { from },
          );
        },
      });
}
/** The search that stands before a question, the last one where several do. */
const standing = ({ question }: Of): Laid | null =>
  question.laid.filter((one) => one.is === "stands" && lookLaid(one) !== null).at(-1) ?? null;
/** Going on with one search that stands. */
export function carryingOn(of: Of, laid: Laid): View | null {
  const pair = mayLay(of);
  const stands = lookLaid(laid);
  if (pair === null || laid.is !== "stands" || stands === null || of.question.form.record === null) return null;
  return press({
    key: `go-on ${laid.laid}`,
    label: "screen.matter.look-on",
    means: "screen.matter.look-on-means",
    tone: "quiet",
    does: () =>
      openForm(
        of.view,
        lookBegun(of, { of: pair, place: questionPlace(of.rule, of.question) }, stands, { began: beganOf(laid) }),
        {
          from: laid,
        },
      ),
  });
}

/** Beginning another search with what one that was left out held, so that a wrong paper is taken out of it and the others
 *  needn't be chosen again. */
export function beginningFrom(of: Of, laid: Laid): View | null {
  const pair = mayLay(of);
  const held = lookLaid(laid);
  if (pair === null || isGone(laid) || held === null || of.question.form.record === null) return null;
  return press({
    key: `from ${laid.laid}`,
    label: "screen.matter.look-from",
    means: "screen.matter.look-from-means",
    tone: "quiet",
    does: () =>
      openForm(
        of.view,
        lookBegun(of, { of: pair, place: questionPlace(of.rule, of.question) }, held, {
          isKept: false,
          began: beganOf(laid),
        }),
        { from: laid },
      ),
  });
}

/** Taking a paper out of the form again. One that the search held already stays, since a search without it would leave the
 *  earlier one standing beside it. */
const takingOut = (key: string, paper: Paper, does: () => void): { readonly end?: View } =>
  paper.isKept
    ? {}
    : {
        end: press({
          key: `out-${key}`,
          label: "screen.matter.take-out",
          means: "screen.matter.take-out-means",
          tone: "quiet",
          does,
        }),
      };
const chooses = (slot: string, label: Phrase, remake: Remake): View =>
  press({
    key: slot,
    label,
    means: "screen.matter.choose-paper-means",
    does: () => remake({ looking: { slot, words: "", document: null, name: null } }),
  });

/** The papers that list the record's days. */
function itsLists(of: Of, made: LookingMade, remake: Remake, kind: NonNullable<Form["listed"]>): View {
  const { listed, looking } = made;
  const isOpen = listed.length === 0 || looking?.slot === "listed";
  const changed = (nth: number, to: Partial<Paper>): Partial<LookingMade> => ({
    listed: listed.map((one, at) => (at === nth ? { ...one, ...to } : one)),
  });
  return layout(
    "stack",
    strong(said("screen.matter.its-lists")),
    paragraph(naming("screen.matter.look-in", called(kind.calls))),
    kind.fromBody ? small(said("screen.matter.from-body-only")) : null,
    listed.length === 0
      ? null
      : layout(
          "sheet",
          ...listed.map((paper, nth) =>
            row({
              key: `listed-${nth}-${paper.document}`,
              words: paper.shown,
              beneath: foundFor(of).says(paper.document),
              says: layout(
                "stack",
                ...paperParts(of.view, made, remake, {
                  slot: `listed-${nth}`,
                  paper,
                  kind,
                  isDated: true,
                  change: (to) => changed(nth, to),
                }),
              ),
              ...takingOut(`listed-${nth}`, paper, () => remake({ listed: listed.filter((one) => one !== paper) })),
            }),
          ),
        ),
    isOpen
      ? choosingDocument(of, made, remake, {
          slot: "listed",
          label: "screen.matter.look-list",
          take: (document, name) => ({ listed: [...listed, paperOf(document, name, null)], looking: null }),
        })
      : layout("acts", chooses("listed", "screen.matter.another-list", remake)),
  );
}

/** A row for each day that the lists tell of: the papers held for it, or that none is, with the way to choose one. Which
 *  days those are the program finds in the lists; where it doesn't tell them, a day is added by the member. */
function itsDays(of: Of, made: LookingMade, remake: Remake, kind: Form["each"]): View {
  const { view, rule } = of;
  const { held, looking } = made;
  const missing =
    laysOf(made) === null || isWithheld(rule) ? [] : (valueIn(view.readings.tried)?.question?.missing ?? []);
  const typed = looking?.slot.startsWith("held-") === true ? [looking.slot.slice("held-".length)] : [];
  const days = [...new Set([...held.map((one) => one.day), ...missing, ...typed])].sort();
  const key = `days ${made.nth}`;
  const change = (nth: number, to: Partial<Paper>): Partial<LookingMade> => ({
    held: held.map((one, at) => (at === nth ? { ...one, paper: { ...one.paper, ...to } } : one)),
  });
  const chosenFor = (on: string): View =>
    choosingDocument(of, made, remake, {
      slot: `held-${on}`,
      label: "screen.matter.look-day",
      take: (document, name) => ({ held: [...held, { day: on, paper: paperOf(document, name, null) }], looking: null }),
    });
  const another = fieldOf(made, "another-day");
  return layout(
    "stack",
    strong(said("screen.matter.its-days")),
    paragraph(naming("screen.matter.look-in", called(kind.calls))),
    kind.fromBody ? small(said("screen.matter.from-body-only")) : null,
    days.length === 0
      ? null
      : layout(
          "sheet",
          ...firstOf(days, key, view.memory.whole).flatMap((on) => {
            const papers = held.flatMap((one, nth) => (one.day === on ? [{ ...one, nth }] : []));
            const isWanting = papers.length === 0 || missing.includes(on);
            const slot = `held-${on}`;
            return [
              ...papers.map(({ paper, nth }) =>
                row({
                  key: `held-${nth}-${paper.document}`,
                  words: line(day(on), paper.shown),
                  beneath: foundFor(of).says(paper.document),
                  says: layout(
                    "stack",
                    ...paperParts(view, made, remake, {
                      slot: `held-${nth}`,
                      paper,
                      kind,
                      isDated: false,
                      change: (to) => change(nth, to),
                    }),
                  ),
                  ...takingOut(`held-${nth}`, paper, () => remake({ held: held.filter((_, at) => at !== nth) })),
                }),
              ),
              ...(isWanting
                ? [
                    row({
                      key: slot,
                      words: line(
                        day(on),
                        said(papers.length === 0 ? "screen.matter.not-held" : "screen.matter.not-held-whole"),
                      ),
                      ...(looking?.slot === slot
                        ? { says: chosenFor(on) }
                        : { end: chooses(slot, "screen.matter.choose-paper", remake) }),
                    }),
                  ]
                : looking?.slot === slot
                  ? [row({ key: slot, words: day(on), says: chosenFor(on) })]
                  : []),
            ];
          }),
        ),
    theRest(days, key, view),
    field({ name: another, label: "screen.matter.another-day", help: "screen.matter.another-day-help", takes: "day" }),
    layout(
      "acts",
      press({
        key: "another-day",
        label: "screen.matter.add-day",
        means: "screen.matter.choose-paper-means",
        tone: "quiet",
        does: ({ typed: given }) => {
          const on = given(another);
          if (/^\d{4}-\d{2}-\d{2}$/.test(on))
            remake({ looking: { slot: `held-${on}`, words: "", document: null, name: null } });
        },
      }),
    ),
  );
}

/** A record that is one file: the file itself, which lists its days and holds them. */
function itsFile(of: Of, made: LookingMade, remake: Remake, kind: Form["each"]): View {
  const { view } = of;
  const { held, looking } = made;
  const isOpen = held.length === 0 || looking?.slot === "file";
  // Of one file the day tells nothing; it is the day on which it was looked through, at the team's place, and by UTC while
  // that isn't known.
  const today = new Date(view.now()).toLocaleDateString("en-CA", {
    timeZone: valueIn(view.readings.zone)?.zone ?? "UTC",
  });
  return layout(
    "stack",
    strong(said("screen.matter.its-file")),
    paragraph(naming("screen.matter.look-in", called(kind.calls))),
    kind.fromBody ? small(said("screen.matter.from-body-only")) : null,
    held.length === 0
      ? null
      : layout(
          "sheet",
          ...held.map((one, nth) =>
            row({
              key: `file-${nth}-${one.paper.document}`,
              words: one.paper.shown,
              beneath: foundFor(of).says(one.paper.document),
              says: layout(
                "stack",
                ...paperParts(view, made, remake, {
                  slot: `file-${nth}`,
                  paper: one.paper,
                  kind,
                  isDated: true,
                  change: (to) => ({
                    held: held.map((other, at) =>
                      at === nth ? { ...other, paper: { ...other.paper, ...to } } : other,
                    ),
                  }),
                }),
              ),
              ...takingOut(`file-${nth}`, one.paper, () => remake({ held: held.filter((other) => other !== one) })),
            }),
          ),
        ),
    isOpen
      ? choosingDocument(of, made, remake, {
          slot: "file",
          label: "screen.matter.look-file",
          take: (document, name) => ({
            held: [...held, { day: today, paper: paperOf(document, name, null) }],
            looking: null,
          }),
        })
      : layout("acts", chooses("file", "screen.matter.another-file", remake)),
  );
}

/** The words that are looked for: the list's own, and for each other term the passage in the act's documents that has
 *  them. */
function itsTerms(
  { view, known: { judged, things } }: Of,
  made: LookingMade,
  remake: Remake,
  record: Form,
): View | null {
  if (record.terms.length === 0) return null;
  const own = record.terms.flatMap(({ own: words }) => words ?? []);
  const near = [...new Set(judged.act.shownBy.map(({ document }) => String(document)))];
  const without = (term: string) => Object.fromEntries(Object.entries(made.terms).filter(([one]) => one !== term));
  const chosen = ({ term, calls, needed, most }: Term): View => {
    const [slot, stands] = [`term-${term}`, made.terms[term]];
    return layout(
      "stack",
      strong(said({ key: "screen.matter.term", values: { term: calls } })),
      small(
        sentences(
          said(needed ? "screen.matter.term-needed" : "screen.matter.term-may"),
          most === null ? null : said({ key: "screen.matter.term-most", values: { most } }),
        ),
      ),
      stands === undefined
        ? choosingPiece(view, made, remake, {
            slot,
            label:
              made.looking?.slot === slot && made.looking.document !== null
                ? "screen.matter.the-passage"
                : "screen.matter.look-paper",
            near: near.map((document) => {
              const held = things.read("document", document);
              const name = held.is === "read" ? (held.value.name?.trim() ?? "") : "";
              return {
                document,
                words:
                  name === ""
                    ? ("screen.matter.in-act-document" as const)
                    : { key: "screen.matter.in-named" as const, values: { name } },
                name: documentNamed(things, document),
              };
            }),
            take: (piece) => ({ terms: { ...made.terms, [term]: piece } }),
          })
        : made.keptTerms.includes(term)
          ? layout("sheet", row({ key: slot, words: stands.shown }))
          : chosenRow(slot, stands.shown, () => remake({ terms: without(term) })),
    );
  };
  return layout(
    "stack",
    strong(said("screen.matter.its-terms")),
    own.length === 0 ? null : paragraph(naming("screen.matter.its-own-terms", joined(own.map(called), "; "))),
    ...record.terms.filter((one) => one.own === null).map(chosen),
  );
}

/** The form for a search of a record. */
export function lookingForm(of: Of, open: LookingMade): View | null {
  const { view } = of;
  const made = lookNamed(of.known.things, open);
  const { record } = made.form;
  if (record === null) return null;
  const remake = remakeOf(view, made);
  const court = courtBefore(view.readings.court, "lay");
  const isGoingOn =
    made.keptTerms.length > 0 || [...made.listed, ...made.held.map(({ paper }) => paper)].some((one) => one.isKept);
  const now = laysOf(made);
  const isFound = made.began?.drafted != null && (now === null || markOf(made.began, now) !== null);
  return subsection(
    { key: "screen.matter.look-through", values: { record: record.calls } },
    form(
      layout("note", said("screen.matter.look-means")),
      isGoingOn ? layout("note", said("screen.matter.look-on-says")) : null,
      isFound
        ? small(
            line(
              origin({ by: "machine" }),
              said("screen.matter.found-look"),
              isGoingOn ? null : said("screen.matter.found-look-check"),
            ),
          )
        : null,
      ...(record.listed === null
        ? [itsFile(of, made, remake, record.each)]
        : [itsLists(of, made, remake, record.listed), itsDays(of, made, remake, record.each)]),
      itsTerms(of, made, remake, record),
      wouldRead(of, made),
      court.note,
      layout(
        "acts",
        act(OPS.lay, {
          key: fieldOf(made, "lay"),
          tone: "primary",
          ...court.after,
          args: () => {
            const lays = laysOf(made);
            return lays === null
              ? { missing: record.listed === null ? "screen.matter.file-needed" : "screen.matter.list-needed" }
              : { ...made.of, question: made.question, lays, drafted: markOf(made.began, lays) };
          },
          then: settled(view),
        }),
        leavingForm(view),
      ),
    ),
  );
}
