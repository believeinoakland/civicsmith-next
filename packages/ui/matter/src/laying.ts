// Bringing a passage to a question, or what the keeper of a record wrote: what counts for the question, the document, the
// passage, which kind of document it is, the words that show that, and what would be read there. The member says that it is
// about this act and which kind it is; what it shows is read from the passage, and nobody says yes or no.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  form,
  gap,
  layout,
  list,
  origin,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  state,
  strong,
  subsection,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { foundFor, naming, type Of, readingOf, valueRead, whyCodes } from "./answer-shown.ts";
import { pickedRows, withPicked } from "./cause.ts";
import { chosenRow, lookingForDocument, markedPassages, offeredRows } from "./choosing.ts";
import type { Seeking } from "./choosing-seen.ts";
import { dateShown } from "./dates.ts";
import {
  beganAs,
  type Form,
  fieldOf,
  foundAs,
  foundBegun,
  type LayingMade,
  type LookingMade,
  laysOf,
  markOf,
  mayLay,
  openForm,
  type Paper,
  paperOf,
  passageBegun,
  passageMended,
  questionPlace,
  remakeOf,
  settled,
  type Votes,
} from "./laying-seen.ts";
import type { Picked } from "./making-seen.ts";
import type { Found, MatterView } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { asked, choosingAtOnce, courtBefore, firstOf, joined, line, sentences, small, theRest } from "./parts.ts";
import { isWithheld, type Laid, listKey, passageLaid } from "./rule-seen.ts";
import { documentNamed, pieceShown, plain } from "./things.ts";

type Kind = Form["kinds"][number] | NonNullable<NonNullable<Form["record"]>["each"]>;

// ---- opening the form ----

/** The ways to bring something to a question: a passage, and, where the list takes it, what the keeper of its record
 *  wrote. `place` is where the form then stands. */
// canon:n6hchy — Reaching a determination: the evidence answers the norm's questions, and the outcome follows, norm by norm
export function layingPresses(of: Of, place: string): readonly View[] {
  const pair = mayLay(of);
  if (pair === null) return [];
  const { form: takes } = of.question;
  const opens = (lays: LayingMade["lays"], label: Phrase): View =>
    press({
      key: `${lays} ${place}`,
      label,
      means: "screen.matter.opens-form-means",
      does: () => openForm(of.view, passageBegun(of, { of: pair, place }, lays)),
    });
  return [
    ...(takes.kinds.length === 0 ? [] : [opens("passage", "screen.matter.lay")]),
    ...(takes.record?.keeper ? [opens("keeper", "screen.matter.lay-keeper")] : []),
  ];
}
/** Bringing a passage of a document that is known already: one that nobody has looked at. */
export function layThis(of: Of, document: string): View | null {
  const pair = mayLay(of);
  if (pair === null || of.question.form.kinds.length === 0) return null;
  const { things } = of.known;
  return press({
    key: `lay ${document}`,
    label: "screen.matter.lay-this",
    means: "screen.matter.opens-form-means",
    does: () => {
      const name = documentNamed(things, document);
      openForm(
        of.view,
        {
          ...passageBegun(of, { of: pair, place: questionPlace(of.rule, of.question) }, "passage"),
          paper: paperOf(document, name, null),
        },
        { looking: { slot: "shows", words: "", document, name } },
      );
    },
  });
}
/** Bringing what a comparison found, as it found it. */
export function layFound(of: Of, found: Found): View | null {
  const pair = mayLay(of);
  if (pair === null) return null;
  return press({
    key: `found ${JSON.stringify(found.lays)}`,
    label: "screen.matter.lay-found",
    means: "screen.matter.opens-form-means",
    does: () => openForm(of.view, foundBegun(of, { of: pair, place: questionPlace(of.rule, of.question) }, found)),
  });
}
/** Setting right how a passage was brought: another kind, day, count or mark. */
export function mendingPress(of: Of, laid: Laid): View | null {
  const pair = mayLay(of);
  if (pair === null || laid.is !== "stands" || passageLaid(laid) === null) return null;
  return press({
    key: `mend ${laid.laid}`,
    label: "screen.matter.mend-laid",
    means: "screen.matter.mend-laid-means",
    tone: "quiet",
    does: () => {
      const begun = passageMended(of, { of: pair, place: questionPlace(of.rule, of.question) }, laid);
      if (begun !== null) openForm(of.view, begun);
    },
  });
}

// ---- what counts ----

/** A kind of document as the list names it, with what it asks of one. */
const kindShown = (kind: Kind, isKeeper = false): View =>
  sentences(
    together(strong(called(kind.calls)), called(".")),
    kind.fromBody ? said(isKeeper ? "screen.matter.from-body-or-handed" : "screen.matter.from-body-only") : null,
    kind.holds.length === 0 ? null : mustHold(kind),
    "alone" in kind && !kind.alone ? said("screen.matter.not-alone") : null,
    "gives" in kind && kind.gives === "by_then" ? said("screen.matter.gives-by-then") : null,
  );
const mustHold = ({ holds }: Pick<Kind, "holds">): View =>
  said({ key: "screen.matter.must-hold", values: { words: holds.join("; ") } });
/** What counts for a question, the document that counts most first, and by which words it is answered. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
const whatCounts = ({ form: { kinds, lookedFor, record }, lays }: LayingMade): View =>
  layout(
    "stack",
    strong(said("screen.matter.what-counts")),
    lays === "passage"
      ? list(
          kinds.map((kind) => kindShown(kind)),
          { numbered: kinds.length > 1 },
        )
      : record?.keeper
        ? paragraph(kindShown(record.keeper, true))
        : null,
    lays === "keeper" || lookedFor.length === 0
      ? null
      : small(said({ key: "screen.matter.answered-by", values: { words: lookedFor.join("; ") } })),
  );

// ---- choosing ----

/** Choosing a document: one that nobody has looked at for the question, one that a comparison found for it, or one looked
 *  for by words. */
export function choosingDocument<T extends LayingMade | LookingMade>(
  of: Of,
  made: T,
  remake: (change: Partial<T>) => void,
  given: {
    readonly slot: string;
    readonly label: Phrase;
    readonly take: (document: string, name: View) => Partial<T>;
  },
): View {
  const {
    view,
    known: { things },
    rule,
    question,
  } = of;
  const { slot, label } = given;
  const key = listKey(rule, question, "unread");
  const { documents: found, says } = foundFor(of);
  const offered = (all: readonly string[]) =>
    all.map((document) => {
      const shown = documentNamed(things, document);
      return { key: document, shown, says: says(document), take: () => remake(given.take(document, shown)) };
    });
  const unread = question.unread.map(String);
  const isShown = new Set(unread);
  const compared = found.filter((one) => !isShown.has(one));
  return layout(
    "stack",
    unread.length === 0
      ? null
      : together(
          strong(said("screen.matter.not-looked-at")),
          offeredRows(slot, offered(firstOf(unread, key, view.memory.whole))),
          theRest(unread, key, view),
        ),
    compared.length === 0
      ? null
      : together(strong(said("screen.matter.comparison-found")), offeredRows(`${slot}-found`, offered(compared))),
    lookingForDocument(view, made, remake, {
      slot,
      label,
      take: (document, name) => remake(given.take(document, name ?? documentNamed(things, document))),
    }),
  );
}

/** One passage that the form asks for, of a document that it holds already: the one chosen, or the way to choose it. Where
 *  it takes several, `picked` are those it has, which stand under the same words. */
export function passageOf<T extends Seeking>(
  view: MatterView,
  made: T,
  remake: (change: Partial<T>) => void,
  given: {
    readonly slot: string;
    readonly label: Phrase;
    readonly paper: Paper;
    readonly stands: Picked | null;
    readonly says?: View | null;
    readonly picked?: View | null;
    readonly keep: (piece: Picked | null) => Partial<T>;
  },
): View {
  const { slot, label, paper, stands, says = null, picked = null, keep } = given;
  if (stands !== null)
    return together(
      strong(said(label)),
      chosenRow(slot, stands.shown, () => remake(keep(null)), says),
    );
  if (made.looking?.slot === slot)
    return markedPassages(view, made, remake, { slot, label, document: paper.document, picked, take: keep });
  return together(
    strong(said(label)),
    picked,
    layout(
      "acts",
      press({
        key: slot,
        label: "screen.matter.choose-passage",
        means: "screen.matter.near-means",
        does: () => remake({ looking: { slot, words: "", document: paper.document, name: paper.shown } } as Partial<T>),
      }),
    ),
  );
}
/** The words by which a document is shown to be of its kind, where the list wants some; and those that give its own day. */
export function paperParts<T extends Seeking>(
  view: MatterView,
  made: T,
  remake: (change: Partial<T>) => void,
  given: {
    readonly slot: string;
    readonly paper: Paper;
    readonly kind: Kind | null;
    readonly isDated: boolean;
    readonly change: (to: Partial<Paper>) => Partial<T>;
  },
): readonly View[] {
  const { slot, paper, kind, isDated, change } = given;
  const marks = (all: readonly Picked[]): Partial<T> => change({ marks: all });
  return [
    ...(kind === null || kind.holds.length === 0
      ? []
      : [
          small(mustHold(kind)),
          passageOf(view, made, remake, {
            slot: `${slot}-mark`,
            label: "screen.matter.shows-kind",
            paper,
            stands: null,
            picked: pickedRows(`${slot}-mark`, paper.marks, (all) => remake(marks(all))),
            keep: (piece) => marks(piece === null ? paper.marks : withPicked(paper.marks, piece)),
          }),
        ].filter((one) => one !== null)),
    ...(isDated
      ? [
          passageOf(view, made, remake, {
            slot: `${slot}-dated`,
            label: "screen.matter.gives-date-if",
            paper,
            stands: paper.dated,
            keep: (dated) => change({ dated }),
          }),
        ]
      : []),
  ];
}

// ---- what would be read there ----

/** The papers of a search as the form holds them, each with the day it is held for, where the record lists its days. */
const papersOf = (made: LayingMade | LookingMade): readonly { readonly document: string; readonly says: View }[] =>
  made.does === "lay"
    ? []
    : [
        ...made.listed.map(({ document, shown }) => ({ document, says: shown })),
        ...made.held.map(({ day: on, paper: { document, shown } }) => ({
          document,
          says: made.form.record?.listed === null ? shown : line(day(on), shown),
        })),
      ];
/** What would be read in what the form holds, and how the question would then read, before anything is recorded; with the
 *  other sums of money that it leaves to be answered for. What Civicsmith would then state of the rule isn't told: it is
 *  shown once this is brought. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function wouldRead({ view, rule, question }: Of, made: LayingMade | LookingMade): View | null {
  if (laysOf(made) === null) return null;
  return layout(
    "box",
    strong(said("screen.matter.would-read")),
    state(asked(view.readings.tried), ({ reads, question: read, sums, notReadWhole, notChecked }) => {
      const then = isWithheld(rule) ? null : read;
      const here = question.laid.map(({ laid }) => String(laid));
      const unread = (then?.gave ?? []).filter(({ by }) => !here.includes(by)).flatMap(({ sentences: all }) => all);
      const named = (label: Phrase, which: readonly unknown[]): View | null =>
        which.length === 0
          ? null
          : together(
              paragraph(said(label)),
              list(
                papersOf(made).flatMap(({ document, says }) => (which.some((one) => one === document) ? [says] : [])),
              ),
            );
      const unsaid = sums.filter(({ said: is }) => is === null);
      return layout(
        "stack",
        reads === null
          ? null
          : paragraph(
              "why" in reads
                ? naming("screen.matter.gave-nothing", said(codeWord("rule-questions", reads.why)))
                : line(
                    naming("screen.matter.read-there", valueRead(reads.value)),
                    reads.day === null || "day" in reads.value
                      ? null
                      : naming("screen.matter.on-day", dateShown(reads.day)),
                  ),
            ),
        named("screen.matter.not-read-whole", notReadWhole),
        named("screen.matter.not-checked", notChecked),
        unread.length === 0 ? null : layout("note", said("screen.matter.read-by-eye")),
        ...unread.map((one) => layout("passage", written(one))),
        paragraph(naming("screen.matter.then-question", then === null ? gap("withheld") : strong(readingOf(then)))),
        ...(then?.reads === "not_known" ? whyCodes(then, null).map((one) => small(one)) : []),
        unsaid.length === 0
          ? null
          : paragraph(
              naming(
                "screen.matter.leaves-sums",
                joined(
                  unsaid.map(({ read: words }) => written(words)),
                  "; ",
                ),
              ),
            ),
        small(said("screen.matter.then-stated")),
      );
    }),
  );
}

// ---- the form ----

/** Closing the form without recording anything. */
export const leavingForm = (view: MatterView): View =>
  press({
    key: "leave-open",
    label: "screen.matter.close-form",
    means: "screen.matter.leave-form-means",
    tone: "quiet",
    does: () => view.remember({ open: null, naming: null }),
  });

/** In the place of a form that began with words that were removed for good since: none of them is shown or sent again. */
// canon:2fvj3r — Expunging
export const goneForm = (view: MatterView): View =>
  layout("stack", small(said("screen.matter.words-gone-meanwhile")), layout("acts", leavingForm(view)));

const VOTES = [
  ["inFavor", "screen.matter.gives-in-favor"],
  ["against", "screen.matter.gives-against"],
  ["present", "screen.matter.gives-present"],
] as const satisfies readonly (readonly [keyof Votes, Phrase])[];

/** The words that a comparison found to show that a document is of this kind, where it took it for one. */
function marksFound(of: Of, made: LayingMade, as: string): readonly Picked[] {
  const lays = foundAs(of, made)?.lays;
  if (lays === undefined || lays.lays === "look" || lays.of.as !== as) return [];
  return lays.of.marks.map((one) => ({ ...plain(one), shown: pieceShown(of.known.things, plain(one)) }));
}
/** Which kind of document it is, in the list's words. With the kind that the comparison took it for come the words that it
 *  found to show it. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const whichKind = (of: Of, made: LayingMade, paper: Paper, remake: (change: Partial<LayingMade>) => void): View =>
  choosingAtOnce({
    name: fieldOf(made, "kind"),
    label: "screen.matter.which-kind",
    all: made.form.kinds.map(({ document, calls }) => ({ value: document, words: called(calls) })),
    stands: paper.as,
    choose: (as) => remake({ paper: { ...paper, as, marks: marksFound(of, made, as) } }),
  });

/** What is said of a passage that the assistant found, brought before or not, with what it took the document for where that
 *  is still what it found. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function foundSays(of: Of, made: LayingMade): View | null {
  if (!beganAs(of, made)?.drafted) return null;
  const lays = foundAs(of, made)?.lays;
  const as = lays === undefined || lays.lays === "look" ? null : lays.of.as;
  const kind = made.form.kinds.find(({ document }) => document === as)?.calls;
  return line(
    origin({ by: "machine" }),
    said(
      kind === undefined ? "screen.matter.found-passage" : { key: "screen.matter.found-passage-as", values: { kind } },
    ),
  );
}
/** The form for a passage, or for what the keeper of the record wrote. It asks for what the list takes for this question,
 *  and nothing more. */
export function layingForm(of: Of, made: LayingMade): View {
  const { view } = of;
  const { form: takes, lays, isMended, paper, shows, day, votes } = made;
  const remake = remakeOf(view, made);
  const kind =
    lays === "keeper"
      ? (takes.record?.keeper ?? null)
      : (takes.kinds.find(({ document }) => document === paper?.as) ?? null);
  const court = courtBefore(view.readings.court, "lay");
  const nothing = { shows: null, day: null, votes: { inFavor: null, against: null, present: null } } as const;
  return subsection(
    isMended ? "screen.matter.mend-laid" : lays === "keeper" ? "screen.matter.lay-keeper" : "screen.matter.lay",
    form(
      layout("note", said(isMended ? "screen.matter.mend-laid-says" : "screen.matter.lay-means")),
      whatCounts(made),
      paper === null
        ? choosingDocument(of, made, remake, {
            slot: "paper",
            label: "screen.matter.look-paper",
            take: (document, name) => ({
              paper: paperOf(document, name, lays === "keeper" ? (kind?.document ?? null) : null),
              looking: { slot: "shows", words: "", document, name },
            }),
          })
        : together(
            strong(said("screen.matter.the-document")),
            isMended
              ? layout("sheet", row({ key: "paper", words: paper.shown, beneath: foundFor(of).says(paper.document) }))
              : chosenRow(
                  "paper",
                  paper.shown,
                  () => remake({ ...nothing, paper: null, looking: null }),
                  foundFor(of).says(paper.document),
                ),
          ),
      paper === null
        ? null
        : isMended && shows !== null
          ? together(
              strong(said("screen.matter.the-passage")),
              layout("sheet", row({ key: "shows", words: shows.shown, beneath: foundSays(of, made) })),
            )
          : passageOf(view, made, remake, {
              slot: "shows",
              label: "screen.matter.the-passage",
              paper,
              stands: shows,
              says: foundSays(of, made),
              keep: (piece) => ({ shows: piece }),
            }),
      ...(paper === null || shows === null
        ? []
        : [
            lays === "keeper" ? null : whichKind(of, made, paper, remake),
            ...(kind === null
              ? []
              : paperParts(view, made, remake, {
                  slot: "paper",
                  paper,
                  kind,
                  isDated: true,
                  change: (to) => ({ paper: { ...paper, ...to } }),
                })),
            lays === "keeper" || !takes.day
              ? null
              : passageOf(view, made, remake, {
                  slot: "day",
                  label: "screen.matter.gives-day",
                  paper,
                  stands: day,
                  keep: (piece) => ({ day: piece }),
                }),
            ...(lays === "keeper" || takes.votes === null
              ? []
              : VOTES.filter(([name]) => name !== "present" || takes.votes === "counts_and_present").map(
                  ([name, label]) =>
                    passageOf(view, made, remake, {
                      slot: name,
                      label,
                      paper,
                      stands: votes[name],
                      keep: (piece) => ({ votes: { ...votes, [name]: piece } }),
                    }),
                )),
          ]),
      wouldRead(of, made),
      court.note,
      layout(
        "acts",
        act(OPS.lay, {
          key: fieldOf(made, "lay"),
          tone: "primary",
          ...court.after,
          args: () => {
            if (paper === null) return { missing: "screen.matter.paper-needed" };
            if (shows === null) return { missing: "screen.matter.passage-needed" };
            if (paper.as === null) return { missing: "screen.matter.kind-needed" };
            const what = laysOf(made);
            return what === null
              ? { missing: "screen.matter.votes-needed" }
              : { ...made.of, question: made.question, lays: what, drafted: markOf(beganAs(of, made), what) };
          },
          then: settled(view),
        }),
        leavingForm(view),
      ),
    ),
  );
}
