// Citing something in the question: looking for it among what the team holds, saying which part of it is meant, and how it
// bears. A passage already marked, words found in a document, another question, a rule, a duty, a figure worked out and a
// finding of a published case are all cited here; another team's finding is in `imported.ts`.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Arguments,
  act,
  type Choice,
  called,
  day,
  field,
  fold,
  form,
  type Given,
  layout,
  link,
  type Missing,
  type OpRef,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  screenAddress,
  searchBox,
  state,
  strong,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { courtOver, isLive, knowingly, mayDo, told, typedIn } from "./acting.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  documentFor,
  documentName,
  isObservation,
  line,
  space,
  valueIn,
  valueOf,
  wentFrom,
} from "./parts.ts";
import type { Picked, Question, QuestionView, Shown } from "./seen.ts";
import { besideWords, placeOf, quoted, quotedWhole, type SaidOfWords, saidOfContent, wordsOf } from "./targets.ts";

type Cite = (typeof OPS)["citeLeg"] extends OpRef<infer A, infer _T, infer _C, infer _N> ? Arguments<A> : never;
type Found = Answer<"search">;
type Role = Cite["role"];
export type Letter = NonNullable<Cite["stated"]["capture"]>;

// ---- what a member says of anything cited ----

const missing = (what: Phrase): Missing => ({ missing: what });
const ROLES: readonly Role[] = ["supports", "cuts_against"];
export const LETTERS: readonly Letter[] = ["A", "B", "C", "D"];
export const letterIn = (given: Given, name: string): Letter | null =>
  LETTERS.find((letter) => letter === given.chosen(name)) ?? null;

/** How it bears on the question, which is the member's to say. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const roleField = (name: string): View =>
  field({
    name,
    label: "screen.document.cite-role",
    takes: { one: ROLES.map((role) => ({ value: role, words: said(codeWord("basis", role)) })) },
    choices: "plain",
  });
export const roleIn = (given: Given, name: string): Role | null =>
  ROLES.find((role) => role === given.chosen(name)) ?? null;

/** The grade a member states on an axis, which can be no better than what the record shows there. `more` is what is known
 *  of the one that the record gives. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
export const letterField = (name: string, axis: "capture" | "connection", more: readonly Phrase[] = []): View =>
  field({
    name,
    label: `screen.question.state-${axis}`,
    help: [`screen.question.state-${axis}-help`, ...more],
    takes: { one: LETTERS.map((letter) => ({ value: letter, words: called(letter) })) },
    choices: "menu",
  });

/** What a member says of a thing as they cite it: its role; a note; and, for one who has more to say, a grade of their own
 *  and that it is a hunch. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
const saying = (of: (name: string) => string): View =>
  layout(
    "stack",
    roleField(of("role")),
    field({
      name: of("note"),
      label: "screen.document.cite-note",
      help: "screen.question.note-help",
      takes: "lines",
      ownWords: true,
    }),
    fold(
      of("more"),
      "screen.question.cite-more",
      layout(
        "stack",
        letterField(of("capture"), "capture"),
        letterField(of("connection"), "connection"),
        field({
          name: of("hunch"),
          label: "screen.question.as-hunch",
          help: "screen.question.as-hunch-help",
          takes: { any: [{ value: "yes", words: said("screen.question.as-hunch-yes") }] },
        }),
      ),
    ),
  );
const saidIn = (given: Given, of: (name: string) => string) => ({
  stated: { capture: letterIn(given, of("capture")), connection: letterIn(given, of("connection")) },
  hunch: given.ticked(of("hunch")).length > 0,
  note: typedIn(given, of("note")),
  drafted: null,
});

// ---- looking for it ----

const MOST = 8;
/** Something found: what is picked by it, its words, what is to be known of them, and where it is from. */
type Offer = {
  readonly key: string;
  readonly picked: Picked;
  readonly words: View;
  readonly notes?: SaidOfWords;
  readonly says: View;
};
/** The kinds of the team's records that are cited whole or by a part, each by the lane that finds them and the part of a
 *  record by which it is called. */
const RECORDS: Readonly<Record<string, { readonly is: "rule" | "duty" | "calculation"; readonly part: string }>> = {
  norms: { is: "rule", part: "citation" },
  obligations: { is: "duty", part: "act" },
  analysis: { is: "calculation", part: "question" },
};
const KIND: Readonly<Record<"document" | "question" | "rule" | "duty" | "calculation", Phrase>> = {
  document: "screen.document.a-document",
  question: "screen.question.a-question",
  rule: "screen.question.a-rule",
  duty: "screen.question.a-duty",
  calculation: codeWord("basis", "calculation"),
};
const text = (value: { readonly charAt: unknown }): string => value as unknown as string;

/** Words of which there is nothing to know beside them. */
const PLAIN: SaidOfWords = {
  envelope: false,
  hidden: false,
  machineRead: false,
  typed: false,
  wordsWider: false,
  readInPart: false,
  released: false,
  useLimit: null,
};

/** What each lane found that can be cited. This question isn't offered to itself. */
function offeredIn(found: Found, lane: Found["lanes"][number], question: string, at: string): readonly Offer[] {
  if (!lane.searched) return [];
  const nameOf = (document: string): View => {
    const held = found.documents.find((one) => one.document === document);
    return held === undefined ? said("screen.document.a-document") : documentName(held);
  };
  const plainName = (document: string): string => {
    const held = found.documents.find((one) => one.document === document);
    return held?.name?.trim() || held?.address || "";
  };
  switch (lane.of) {
    case "content":
      return lane.hits.map(({ key, piece, excerpt }) => ({
        key,
        picked: {
          is: "piece",
          document: text(piece.document),
          address: text(piece.address),
        },
        words: excerpt === null ? nameOf(text(piece.document)) : quoted(excerpt.text),
        notes: saidOfContent(piece),
        says: line(
          said("screen.find.cited-passage"),
          isObservation(text(piece.document)) ? said("screen.find.kind-observation") : nameOf(text(piece.document)),
          placeOf(piece.place),
        ),
      }));
    case "passages":
      return lane.hits.map(({ key, document, place, excerpt, says, hidden, machineRead }) => {
        const of: SaidOfWords = { ...PLAIN, envelope: says === "envelope", hidden, machineRead };
        return {
          key,
          picked: {
            is: "passage",
            document: text(document),
            place: place as unknown as Extract<Picked, { is: "passage" }>["place"],
            name: plainName(text(document)),
            words: excerpt.text,
            of,
          },
          words: quoted(excerpt.text),
          notes: of,
          says: line(nameOf(text(document)), placeOf(place)),
        };
      });
    case "documents":
      return lane.hits.map(({ key, document }) => ({
        key,
        picked: { is: "document", id: text(document), name: plainName(text(document)), at },
        words: nameOf(text(document)),
        says: said(KIND.document),
      }));
    case "team":
      return lane.hits
        .filter(({ type, item }) => type === "inquiry" && item !== question)
        .map(({ key, item, title }) => ({
          key,
          picked: { is: "question", id: text(item), name: title ?? "", at },
          words: title === null ? said(KIND.question) : called(title),
          says: said(KIND.question),
        }));
    case "records": {
      const record = RECORDS[lane.lane];
      if (record === undefined) return [];
      return lane.hits.map(({ key, found: one }) => {
        const name = one.shown.find(({ part }) => part === record.part)?.value;
        const called_ = typeof name === "string" ? name : "";
        return {
          key,
          picked: { is: record.is, id: text(one.record), name: called_, at },
          words: called_ === "" ? said(KIND[record.is]) : called(called_),
          says: said(KIND[record.is]),
        };
      });
    }
    default:
      return [];
  }
}

/** What was found, lane by lane, each to be picked; and whether there may be more. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
// canon:xy94zf — An answer is an envelope that states the limit applied and whether it was cut
function foundOf(view: QuestionView, question: string, found: Found, words: string): View {
  const at = new Date(view.now()).toISOString();
  const each = found.lanes.map((lane) => offeredIn(found, lane, question, at));
  const shown = each.flatMap((all) => all.slice(0, MOST));
  const isWhole =
    each.every((all) => all.length <= MOST) &&
    found.lanes.every((lane) =>
      lane.searched ? lane.looked === "whole" && lane.next === null : lane.not.why !== "unreadable",
    );
  if (shown.length === 0)
    return layout(
      "small",
      said({ key: isWhole ? "screen.find.look-none" : "screen.find.look-none-so-far", values: { words } }),
    );
  return together(
    layout(
      "sheet",
      ...shown.map(({ key, picked, words: says, notes, says: from }) =>
        row({
          key: `found-${key}`,
          words: says,
          beneath: [from, ...(notes === undefined ? [] : besideWords(notes))],
          end: press({
            key: `pick-${key}`,
            label: "screen.find.choose-it",
            means: "screen.find.choose-it-means",
            does: () => view.remember({ citing: { words, picked } }),
          }),
        }),
      ),
    ),
    isWhole ? null : layout("small", said("screen.find.look-more")),
  );
}

// ---- which part of it is meant ----

/** What a thing picked still has to be asked for, and what is cited once it is. */
type Part = { readonly ask: View | null; readonly rests: (given: Given) => Cite["rests"] | Missing };
const targeted = (target: Extract<Cite["rests"], { readonly target: unknown }>["target"]): Cite["rests"] => ({
  target,
});

/** Which of several is meant, in a list; `none` stands where there is nothing to choose from. */
const choose = (name: string, label: Phrase, help: Phrase, all: readonly Choice[]): View =>
  field({ name, label, help, takes: { one: all }, choices: all.length > MOST ? "menu" : "plain" });

/** Where a passage of a document is chosen: among those marked in it, or the whole of it. The document's own page, opened
 *  for this question, is where another is marked. */
// canon:hf5a4g — Every reference points at content, in one target vocabulary
function ofDocument(view: QuestionView, question: string, document: string, name: string): Part {
  return {
    ask: layout(
      "stack",
      state(asked(view.readings.pieces), ({ given: { items, next }, each }) => [
        choose(name, "screen.question.which-passage", "screen.question.which-passage-help", [
          ...items
            .map((piece, at) => ({ piece, read: valueIn(each[at]) }))
            .filter(({ piece }) => piece.place.kind !== "document")
            .map(({ piece, read }) => ({
              value: text(piece.address),
              words:
                read === null
                  ? line(placeOf(piece.place), ...besideWords(saidOfContent(piece)))
                  : line(wordsOf(read), placeOf(piece.place), ...besideWords(saidOfContent(read))),
            })),
          { value: WHOLE, words: said("screen.document.whole") },
        ]),
        next === null ? null : layout("small", said("screen.question.more-passages")),
      ]),
      layout("links", link(documentFor(document, question), withIcon("capture", said("screen.question.mark-another")))),
    ),
    rests: (given) => {
      const address = given.chosen(name);
      if (address === null) return missing("screen.question.which-passage-needed");
      return address === WHOLE ? { document, place: null } : targeted({ kind: "content", document, address });
    },
  };
}
const WHOLE = "whole";

/** A question as it stands now, or as an edition of a published case froze it. */
function ofQuestion(view: QuestionView, id: string, name: string): Part {
  const editions = valueIn(view.readings.other)?.publishedIn ?? [];
  const now = targeted({ kind: "inquiry", inquiry: id });
  // By what it is and not by its place, since another may be published while the member chooses.
  const editionOf = (one: (typeof editions)[number]): string => valueOf(one.case, one.edition);
  if (editions.length === 0) return { ask: state(asked(view.readings.other), () => null), rests: () => now };
  return {
    ask: choose(name, "screen.question.which-finding", "screen.question.which-finding-help", [
      { value: WHOLE, words: said("screen.question.as-it-stands") },
      ...editions.map((one) => ({
        value: editionOf(one),
        words: said({ key: "screen.question.as-published", values: { edition: one.edition, case: text(one.case) } }),
      })),
    ]),
    rests: (given) => {
      const chosen = given.chosen(name);
      if (chosen === null) return missing("screen.question.which-finding-needed");
      if (chosen === WHOLE) return now;
      const edition = editions.find((one) => editionOf(one) === chosen);
      return edition === undefined
        ? missing("screen.question.which-finding-needed")
        : targeted({ kind: "published_case", case: text(edition.case), edition: edition.edition, finding: id });
    },
  };
}

/** The whole rule, or one of the parts of it that the team holds. */
const ofRule = (view: QuestionView, question: string, norm: string, name: string): Part => ({
  ask: state(asked(view.readings.rule), ({ norm: { removed }, portions }) => [
    wentFrom(view, question, removed),
    choose(name, "screen.question.which-portion", "screen.question.which-portion-help", [
      ...portions.map(({ path }) => ({ value: text(path), words: called(text(path)) })),
      { value: WHOLE, words: said("screen.question.whole-rule") },
    ]),
  ]),
  rests: (given) => {
    const portion = given.chosen(name);
    return portion === null
      ? missing("screen.question.which-portion-needed")
      : targeted({ kind: "standard", norm, portion: portion === WHOLE ? null : portion });
  },
});

type Time = Answer<"occurrencesOf">["occurrences"][number];
type Ended = NonNullable<Time["derivation"]["sourceEnded"]>;
/** That what a duty rests on has ended, and the last day it was in force, or the latest day that may have been. */
const endedSaid = ({ exact, lastDay }: Ended): View =>
  together(said(exact ? "screen.subject.source-ended" : "screen.subject.source-ended-latest"), space, day(lastDay));
type InForce = Extract<Time["derivation"]["sourceInForce"], { readonly answer: unknown }>["answer"];
/** Why it can't be told whether what a duty rests on was in force, in a few words. */
const whyUntold = (reason: InForce["reason"]): Phrase =>
  "boundNotStated" in reason
    ? reason.boundNotStated === "start"
      ? "screen.standard.start-untold"
      : "screen.standard.end-untold"
    : "movedBy" in reason
      ? "screen.due-date.source-moved"
      : "partChanged" in reason
        ? "screen.due-date.source-changed-in-part"
        : "overriddenBy" in reason
          ? "screen.due-date.source-displaced"
          : "takenBackBy" in reason
            ? "screen.due-date.source-taken-back"
            : "screen.due-date.force-untold";
/** Of a time that is late, the answer by which it isn't known whether what the duty rests on was in force on the day that
 *  counts; `null` where that is known, or where the time isn't late. */
function doubtOf({ state: stands, derivation: { sourceInForce } }: Time): InForce | null {
  if ((stands !== "overdue" && stands !== "met_late") || !("answer" in sourceInForce)) return null;
  return sourceInForce.answer.answer === "undetermined" ? sourceInForce.answer : null;
}
/** One time that a duty falls due, with how it stands: why, where that can't be told; and beside one that is late, that it
 *  isn't known whether what it rests on was in force. Of one that is owed no more because the law or order behind it
 *  ended, that is said. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:xpbt1b — What would fall due after its source ended is no longer owed
const ofDuty = (view: QuestionView, question: string, obligation: string, name: string): Part => ({
  ask: state(asked(view.readings.times), ({ occurrences, undated, removed }) => {
    const all = [...occurrences, ...undated];
    const went = [
      ...removed,
      ...all.flatMap((time) => [...time.triggerRemoved, ...time.matchRemoved, ...(doubtOf(time)?.removed ?? [])]),
    ];
    return [
      wentFrom(view, question, went),
      all.length === 0
        ? layout("small", said("screen.question.no-times"))
        : choose(
            name,
            "screen.question.which-time",
            "screen.question.which-time-help",
            all.map((time) => {
              const { key, trigger, reason, derivation } = time;
              const stands = said(codeWord("obligations", time.state));
              const doubt = doubtOf(time);
              return {
                value: text(key),
                words: line(
                  called(trigger.label ?? trigger.ref),
                  reason === null ? stands : together(stands, called(", "), said(codeWord("obligations", reason))),
                  doubt === null
                    ? null
                    : together(said("screen.due-date.force-beside"), space, said(whyUntold(doubt.reason))),
                  derivation.sourceEnded === undefined ? null : endedSaid(derivation.sourceEnded),
                ),
              };
            }),
          ),
    ];
  }),
  rests: (given) => {
    const occurrence = given.chosen(name);
    return occurrence === null
      ? missing("screen.question.which-time-needed")
      : targeted({ kind: "occurrence", obligation, occurrence });
  },
});

function partOf(view: QuestionView, question: string, picked: Picked, name: string): Part {
  switch (picked.is) {
    case "passage":
      return { ask: null, rests: () => ({ document: picked.document, place: picked.place }) };
    case "piece":
      return {
        ask: null,
        rests: () => targeted({ kind: "content", document: picked.document, address: picked.address }),
      };
    case "document":
      return ofDocument(view, question, picked.id, name);
    case "question":
      return ofQuestion(view, picked.id, name);
    case "rule":
      return ofRule(view, question, picked.id, name);
    case "duty":
      return ofDuty(view, question, picked.id, name);
    case "calculation":
      return { ask: null, rests: () => targeted({ kind: "calculation", calculation: picked.id }) };
  }
}

// ---- the act ----

/** What is picked, which part of it, how it bears, and the act that cites it. What is cited joins the question as it
 *  stands now, whichever reading is shown, and that is then shown. */
// canon:npv4r3 — A member draws the legs for a conclusion
export function citing(
  view: QuestionView,
  given: {
    readonly name: string;
    readonly rests: (given: Given) => Cite["rests"] | Missing;
    readonly question: string;
    readonly label: Phrase;
    readonly then: () => void;
  },
): View {
  const { name, rests, question, label, then } = given;
  const of = (part: string): string => `${name}-${part}-${view.memory.done}`;
  const known = knowingly(view, name);
  return layout(
    "stack",
    saying(of),
    known.box,
    layout(
      "acts",
      act(OPS.citeLeg, {
        key: name,
        label,
        tone: "primary",
        args: (all) => {
          const what = rests(all);
          if ("missing" in what) return what;
          const role = roleIn(all, of("role"));
          if (role === null) return missing("screen.document.cite-role-needed");
          return { question, rests: what, role, ...saidIn(all, of), limited: known.said(all) };
        },
        refused: known.refused,
        ...told(view, OPS.citeLeg),
        then,
      }),
    ),
  );
}

/** What stands after something was cited: the question as it stands now, which holds it, and its forms blank. */
export const afterCiting = ({ memory, address }: QuestionView) => ({
  done: memory.done + 1,
  citing: null,
  ...((memory.reading === null ? address.within !== null : memory.reading.version !== null) && {
    reading: { version: null },
  }),
});

/** What is picked: of a passage all its words, with what is to be known of them, since they are cited as they stand. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
const nameShown = (view: QuestionView, picked: Picked): View => {
  const withNotes = (words: View, of: SaidOfWords): View =>
    layout("stack", words, ...besideWords(of).map((note) => layout("small", note)));
  if (picked.is === "piece")
    return state(asked(view.readings.piece), (read) => withNotes(wordsOf(read, quotedWhole), saidOfContent(read)));
  if (picked.is === "passage") return withNotes(quotedWhole(picked.words), picked.of);
  return picked.name === "" ? said(KIND[picked.is]) : called(picked.name);
};

/** The button that opens the line to look by. */
export const citingFrom = (view: QuestionView, label: Phrase, tone?: "primary"): View =>
  press({
    label,
    means: "screen.question.cite-means",
    ...(tone !== undefined && { tone }),
    does: () => view.remember({ citing: { words: "", picked: null } }),
  });

/** "Cite a passage", which opens the line to look by; and "Add a document" beside it. */
export function cite(view: QuestionView, question: Question, shown: Shown): View | null {
  const { memory, readings, remember } = view;
  const id = question.question;
  const add = link(screenAddress(AT.add, { subject: id }), withIcon("add", said("screen.question.add-document")));
  if (!mayDo(view, OPS.citeLeg)) return null;
  const { citing: now } = memory;
  if (now === null) return layout("acts", citingFrom(view, "screen.question.cite", "primary"), add);
  const close = press({
    key: "cite",
    label: "screen.shell.cancel",
    means: "screen.question.cite-leave",
    tone: "quiet",
    does: () => remember({ citing: null }),
  });
  const { picked, words } = now;
  const part = picked === null ? null : partOf(view, id, picked, `part-${memory.done}`);
  return layout(
    "box",
    paragraph(strong(said("screen.question.cite"))),
    isLive(shown) ? null : layout("small", said("screen.question.cite-live")),
    courtOver(view, OPS.citeLeg),
    picked === null || part === null
      ? together(
          layout("small", said("screen.question.cite-help")),
          searchBox(
            { name: "cite-look", label: "screen.question.cite-look", most: 200 },
            press({
              key: "cite-look",
              label: "screen.find.look",
              means: "screen.find.look-means",
              icon: "search",
              tone: "primary",
              does: ({ typed }) => {
                const sought = typed("cite-look").trim();
                remember({ citing: { words: sought, picked: null, empty: sought === "" } });
              },
            }),
          ),
          now.empty === true ? layout("note", said("screen.find.look-words-needed")) : null,
          words === "" ? null : state(asked(readings.found), (found) => foundOf(view, id, found, words)),
        )
      : form(
          layout(
            "sheet",
            row({
              key: "picked",
              words: nameShown(view, picked),
              beneath:
                picked.is === "passage"
                  ? line(picked.name === "" ? said(KIND.document) : called(picked.name), placeOf(picked.place as never))
                  : picked.is === "piece"
                    ? said("screen.find.cited-passage")
                    : said(KIND[picked.is]),
              end: press({
                key: "picked",
                label: "screen.find.choose-another",
                means: "screen.find.choose-another-means",
                tone: "quiet",
                does: () => remember({ citing: { words, picked: null } }),
              }),
            }),
          ),
          part.ask,
          citing(view, {
            name: "cite",
            rests: part.rests,
            question: id,
            label: "screen.find.cite-one",
            then: () => remember(afterCiting(view)),
          }),
        ),
    layout("acts", close, add),
  );
}
