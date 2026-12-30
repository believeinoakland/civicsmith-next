// What the question waits for: a document set aside that it needs, what its members said they await, the hunches it leans
// on and has yet to clear, and what the machine suggests of what is held and not vouched for.

import { codeWord, itemKindWords, type WordKey } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  field,
  fold,
  form,
  hunch,
  layout,
  link,
  list,
  moment,
  origin,
  row,
  said,
  section,
  setAside,
  strong,
  subsection,
  tag,
  thing,
  together,
  undetermined,
  type View,
  wait,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { asideRest, courtOver, isWorked, mayDo, suggestionsUntold, told, typedIn } from "./acting.ts";
import { matterNamed } from "./matters.ts";
import { type Answer, OPS } from "./ops.ts";
import { byWhom, documentFor, documentName, line, member, projectNamed, space, untold, valueIn } from "./parts.ts";
import {
  citedSince,
  headKnown,
  knownIn,
  type Naming,
  projectName,
  type Question,
  type QuestionView,
  type Shown,
} from "./seen.ts";
import { type Known, saidOf, type Told, targetOf, toldOf } from "./targets.ts";

type Aside = Question["documentsAside"][number];
type Wait = Question["waits"][number];
type Find = Answer<"finds">["items"][number];

/** A document, by its name where that was read, which leads to it for this question. */
const documentShown = (known: Known, document: string, question: string): View => {
  const held = toldOf(known, document, "document")?.held;
  return link(
    documentFor(document, question),
    held === undefined ? said("screen.document.a-document") : documentName(held),
  );
};

/** A document captured for the question that somebody set aside, with why; whoever may contribute restores it with a
 *  reason, or finds another source. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
const asideRow = (view: QuestionView, question: Question, known: Known, { document, by, at, reason }: Aside): View =>
  row({
    key: `aside-${document}`,
    mark: withIcon("clock", called("")),
    words: together(
      said("screen.question.waits-aside"),
      space,
      documentShown(known, document, question.question),
      called(" "),
      said("screen.question.set-aside-by"),
      space,
      member(by),
      called(": "),
      written(`“${reason}”`),
    ),
    beneath: line(moment(at), said("screen.question.acts-stay")),
    says: isWorked(question)
      ? layout(
          "acts",
          act(OPS.restoreDocuments, {
            key: document,
            label: "screen.question.restore",
            args: (given) => ({ documents: [document], reason: given.reason }),
            ...told(view, OPS.restoreDocuments),
          }),
          link("/app/find", withIcon("search", said("screen.question.another-source"))),
        )
      : null,
  });

/** Saying what came of a wait: what was found, and a new day, or that it is over. */
function answering(view: QuestionView, question: string, { wait: id }: Wait): View {
  const { memory, remember } = view;
  const of = (name: string): string => `wait-${name}-${id}-${memory.done}`;
  return form(
    courtOver(view, OPS.answerWait),
    field({ name: of("note"), label: "screen.question.wait-found", takes: "lines", ownWords: true }),
    field({
      name: of("then"),
      label: "screen.question.wait-then",
      takes: {
        one: [
          { value: "until", words: said("screen.question.wait-until") },
          { value: "over", words: said("screen.question.wait-over") },
          { value: "same", words: said("screen.question.wait-same") },
        ],
      },
      choices: "plain",
    }),
    field({ name: of("until"), label: "screen.question.wait-new-day", takes: "day" }),
    layout(
      "acts",
      act(OPS.answerWait, {
        key: id,
        args: (given) => {
          const then = given.chosen(of("then"));
          const until = typedIn(given, of("until"));
          if (then === null) return { missing: "screen.question.wait-then-needed" };
          if (then === "until" && until === null) return { missing: "screen.question.wait-day-needed" };
          return {
            question,
            wait: id,
            note: typedIn(given, of("note")),
            then: then === "over" ? { over: true as const } : then === "until" && until !== null ? { until } : null,
          };
        },
        ...told(view, OPS.answerWait),
        then: () => remember({ done: memory.done + 1 }),
      }),
    ),
  );
}

/** The caller's own reminder of a wait, which nobody else sees. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
function reminding(view: QuestionView, question: string, { wait: id, reminder }: Wait): View {
  const { memory, remember } = view;
  const on = `remind-${id}-${memory.done}`;
  return form(
    reminder === null ? null : layout("small", said("screen.question.reminded-on"), space, day(reminder)),
    field({ name: on, label: "screen.question.remind-day", help: "screen.question.remind-day-help", takes: "day" }),
    layout(
      "acts",
      act(OPS.remindMeOfWait, {
        key: id,
        args: (given) => {
          const chosen = typedIn(given, on);
          return chosen === null ? { missing: "screen.question.wait-day-needed" } : { question, wait: id, on: chosen };
        },
        then: () => remember({ done: memory.done + 1 }),
      }),
      reminder === null
        ? null
        : act(OPS.remindMeOfWait, {
            key: `${id}-off`,
            label: "screen.question.remind-off",
            tone: "quiet",
            args: () => ({ question, wait: id, on: null }),
          }),
    ),
  );
}

/** One dated wait: for what, from whom and by when; who set it and in which project; and the last word on it. */
// canon:fa7ast — Dated waits on an inquiry, each saying what, from whom and by when
function waitRow(view: QuestionView, question: Question, known: Known, one: Wait): View {
  const { what, from, by, state, setBy, setIn, looked, ended, wait: id } = one;
  const { within } = view.address;
  const isOpen = ended === null && isWorked(question);
  return row({
    key: `wait-${id}`,
    words: wait({
      what: written(what),
      from: from === null ? said("screen.question.wait-from-nobody") : written(from),
      by: day(by),
    }),
    beneath: line(
      tag(codeWord("inquiry", state), { as: state === "due" ? "attention" : "plain" }),
      together(said("screen.question.wait-set-by"), space, member(setBy)),
      setIn === null
        ? null
        : projectNamed(
            setIn,
            setIn === within ? projectName(view) : (toldOf(known, setIn, "project")?.project.name ?? null),
          ),
      looked === null
        ? null
        : together(
            said("screen.question.wait-looked"),
            space,
            byWhom(looked.by, looked.at),
            looked.note === null ? null : together(called(": "), written(`“${looked.note}”`)),
          ),
    ),
    says: isOpen
      ? layout(
          "stack",
          mayDo(view, OPS.answerWait)
            ? fold(`answer-${id}`, "screen.question.wait-answer", answering(view, question.question, one))
            : null,
          mayDo(view, OPS.remindMeOfWait)
            ? fold(`remind-${id}`, "screen.question.remind", reminding(view, question.question, one))
            : null,
        )
      : null,
  });
}

/** Setting a wait on the question. */
function setting(view: QuestionView, question: Question): View | null {
  if (!isWorked(question) || question.state !== "open" || !mayDo(view, OPS.setWait)) return null;
  const { memory, remember, address } = view;
  const of = (name: string): string => `await-${name}-${memory.done}`;
  return fold(
    "await",
    "screen.question.wait-for",
    form(
      courtOver(view, OPS.setWait),
      field({ name: of("what"), label: "screen.question.wait-what", takes: "line", ownWords: true }),
      field({
        name: of("from"),
        label: "screen.question.wait-from",
        help: "screen.question.wait-from-help",
        takes: "line",
      }),
      field({ name: of("by"), label: "screen.question.wait-by", takes: "day" }),
      layout("small", said("screen.question.wait-seen")),
      layout(
        "acts",
        act(OPS.setWait, {
          args: (given) => {
            const what = typedIn(given, of("what"));
            const by = typedIn(given, of("by"));
            if (what === null) return { missing: "screen.question.wait-what-needed" };
            if (by === null) return { missing: "screen.question.wait-day-needed" };
            return { question: question.question, what, from: typedIn(given, of("from")), by, project: address.within };
          },
          ...told(view, OPS.setWait),
          then: () => remember({ done: memory.done + 1 }),
        }),
      ),
    ),
  );
}

const heldNamed = (document: string, told: Told | undefined, question: string): View =>
  link(
    documentFor(document, question),
    told?.of === "document" ? documentName(told.held) : said("screen.document.a-document"),
  );
const suggestionAnswered = (view: QuestionView, suggestion: string, taken: boolean): View =>
  act(OPS.answerSuggestion, {
    key: `${suggestion}-${taken}`,
    label: taken ? "screen.question.suggestion-take" : "screen.question.suggestion-dismiss",
    tone: "quiet",
    args: () => ({ suggestion, taken }),
    ...told(view, OPS.answerSuggestion),
  });

/** What the machine suggests bears on the question, of what is held and not vouched for: one quiet line that opens. To
 *  look a document over is the member's; what was suggested ends for everybody once one answers it. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function suggested(view: QuestionView, question: Question): View | null {
  const all = valueIn(view.readings.suggestions);
  if (!isWorked(question)) return null;
  if (all === null) return suggestionsUntold(view.readings.suggestions, undefined, null);
  if (all.given.length === 0) return null;
  const { given, each }: Naming<Answer<"heldSuggestions">> = all;
  return fold(
    "suggested",
    { key: "screen.question.suggested", values: { count: given.length } },
    layout(
      "stack",
      layout("small", said("screen.question.suggested-says")),
      layout(
        "sheet",
        ...given.map(({ suggestion, document, reason }, at) => {
          const held = valueIn(each[at]) ?? undefined;
          return row({
            key: `suggested-${suggestion}`,
            mark: origin({ by: "machine" }),
            words: heldNamed(document, held, question.question),
            beneath: together(said("screen.question.suggested-why"), space, written(reason)),
            end: layout(
              "acts",
              suggestionAnswered(view, suggestion, true),
              suggestionAnswered(view, suggestion, false),
            ),
          });
        }),
      ),
    ),
  );
}

/** The held documents that were suggested and turned down, apart, each to be taken up all the same. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function asideHeld(view: QuestionView, question: Question): View | null {
  const read = view.readings.dismissed;
  const { given, each }: Naming<Answer<"dismissedSuggestions">> = valueIn(read) ?? { given: [], each: [] };
  const aside = setAside(
    "held",
    given.map(({ suggestion, document, reason, dismissed, taken }, at) => ({
      key: suggestion,
      mark: origin({ by: "machine" }),
      words: heldNamed(document, valueIn(each[at]) ?? undefined, question.question),
      by: dismissed === null ? null : { who: member(String(dismissed.by)), at: dismissed.at },
      // Nobody is asked why as they turn one down.
      reason: null,
      says: layout("small", said("screen.question.suggested-why"), space, written(reason)),
      ...(taken !== undefined && { taken: { by: member(String(taken.by)), at: taken.at } }),
      ...(isWorked(question) && { act: layout("acts", suggestionAnswered(view, suggestion, true)) }),
    })),
    { rest: asideRest(view, read, null, null) },
  );
  return aside === null ? null : subsection("screen.question.suggested-held", aside);
}

/** What exploring found and a member set aside, apart. It is used by citing it, and says so where that was done since. */
// canon:zq7qze — The system's judgment of a find is a labeled signal, never a grade, a stored score or a ranking
function asideFinds(view: QuestionView, question: Question): View | null {
  const read = view.readings.findsAside;
  const all = valueIn(read);
  const known = all === null ? null : knownIn("findsAside", all);
  const items = all?.given.items ?? [];
  const next = all?.given.next ?? null;
  const foundNamed = (id: string): View => {
    const held = known === null ? null : toldOf(known, id, "document");
    if (held !== null) return heldNamed(id, held, question.question);
    return known === null ? called(id) : matterNamed({ record: id }, known, question.question);
  };
  const shown = setAside(
    "finds",
    items.map((one) => {
      const { find, found, heldLater, signal, setAside: aside } = one;
      const cited = citedSince(question, one);
      const signals = bearingSaid(signal.bears);
      const { met, of } = signal.falseAlarms;
      return {
        key: find,
        mark: origin({ by: "machine" }),
        words: foundNamed(found),
        by: aside === null ? null : { who: member(String(aside.by)), at: aside.at },
        reason: aside?.reason ?? null,
        says: [
          signals === null ? [] : said({ key: signals, values: { false_alarms: met, false_alarms_of: of } }),
          signal.how === null
            ? said("screen.assistant.signal-untold")
            : together(said("screen.question.hunch-how"), space, written(signal.how)),
          heldLater === null ? [] : together(said("screen.assistant.held-later"), space, foundNamed(heldLater)),
        ]
          .flat()
          .map((part) => layout("small", part)),
        ...(cited === null
          ? isWorked(question) &&
            mayDo(view, OPS.citeLeg) && { act: layout("small", said("screen.question.aside-cite")) }
          : {
              taken: {
                by: cited.by.by === "member" ? member(cited.by.member) : said("screen.question.the-assistant"),
                at: cited.at,
              },
            }),
      };
    }),
    { rest: asideRest(view, read, "findsAside", next) },
  );
  return shown === null ? null : subsection("screen.assistant.finds", shown);
}
/** What the item of a find says of how it bears: the same words here as in the reader's queue. They are asked for as it is
 *  drawn, since in a browser they come after the page. */
const bearingSaid = (bears: Find["signal"]["bears"]): WordKey | null =>
  itemKindWords({
    name: "find_offered",
    says: ["supports", "cuts_against", "unclear"],
  } as unknown as Parameters<typeof itemKindWords>[0])?.says(bears) ?? null;

/** What stands under the strength: what is waited for, and what was suggested. */
export function waiting(view: QuestionView, question: Naming<Question>): View | null {
  const { given } = question;
  const known = headKnown(view, question);
  const aside = given.documentsAside.filter((one) => one.act === "set_aside");
  const open = given.waits.filter(({ ended }) => ended === null);
  const over = given.waits.filter(({ ended }) => ended !== null);
  const isSuggested =
    (valueIn(view.readings.suggestions)?.given ?? []).length > 0 ||
    (valueIn(view.readings.dismissed)?.given ?? []).some(({ taken }) => taken === undefined);
  const waitsShown = (waits: readonly Wait[]) => waits.map((one) => waitRow(view, given, known, one));
  return together(
    aside.length === 0 || !isWorked(given) ? null : courtOver(view, OPS.restoreDocuments),
    aside.length + open.length === 0
      ? null
      : layout("sheet", ...aside.map((one) => asideRow(view, given, known, one)), ...waitsShown(open)),
    setting(view, given),
    over.length === 0 ? null : fold("waits-over", "screen.question.waits-over", layout("sheet", ...waitsShown(over))),
    isWorked(given) && isSuggested ? courtOver(view, OPS.answerSuggestion) : null,
    suggested(view, given),
    asideHeld(view, given),
    asideFinds(view, given),
  );
}

const CLEARED = {
  evidenced: "screen.question.cleared-evidenced",
  holds_without: "screen.question.cleared-without",
} as const;

/** The hunches the reading shown leans on, wherever beneath it they are held, and those that were cleared. It is a status
 *  where the work is, and never a notice. */
// canon:2t8z0b — A standing "Hunches to clear" list sits where the work lives
// canon:45sfcp — A hunch is visible as a hunch on every surface from the moment it is made
export function leaningOn(view: QuestionView, question: Question, shown: Shown): View | null {
  const { leaning } = shown;
  const id = question.question;
  const cleared = question.hunchesCleared;
  const read = valueIn(leaning);
  const isRefused = leaning.is === "refused" || leaning.is === "unreached";
  if (!isRefused && (read === null || (read.hunches.length === 0 && read.whole)) && cleared.length === 0) return null;
  return section(
    "screen.question.hunches-to-clear",
    layout(
      "stack",
      isRefused ? layout("small", untold(leaning)) : null,
      read === null || read.hunches.length === 0
        ? null
        : layout(
            "sheet",
            ...read.hunches.map((one, at) => {
              const leg = one.question === id ? shown.basis.legs.find(({ leg: key }) => key === one.leg) : undefined;
              return row({
                key: `hunch-${at}`,
                mark: hunch(one.by.by === "member" ? called(one.by.member) : said("screen.question.the-assistant")),
                words:
                  one.note === null
                    ? leg === undefined
                      ? said("screen.question.hunch-unworded")
                      : saidOf(leg, shown.known, id).name
                    : written(one.note),
                beneath: line(
                  byWhom(one.by.by === "member" ? one.by.member : null, one.at),
                  one.question === id
                    ? null
                    : thing({
                        kind: "question",
                        id: one.question,
                        name: said("screen.question.hunch-elsewhere"),
                        card: [said("screen.question.card")],
                      }),
                ),
              });
            }),
          ),
      read === null || read.whole ? null : layout("small", undetermined(said("screen.question.hunches-not-whole"))),
      cleared.length === 0
        ? null
        : fold(
            "hunches-cleared",
            "screen.question.hunches-cleared",
            list(
              cleared.map((one) =>
                together(
                  strong(said(CLEARED[one.how])),
                  space,
                  said(codeWord("basis", targetOf({ target: one.target }).kind)),
                  called(" · "),
                  byWhom(one.by, one.at),
                  one.reason === null
                    ? together(called(" · "), said("screen.question.reason-removed"))
                    : together(called(": "), written(`“${one.reason}”`)),
                ),
              ),
            ),
          ),
    ),
    { means: "screen.question.hunches-to-clear-means" },
  );
}
