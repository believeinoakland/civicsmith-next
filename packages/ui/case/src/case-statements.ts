// The parts of a draft that are sentences: each sentence with what it rests on and how it is stated, one changed, taken
// out or added.

import { codeWord } from "@civicsmith/edge-words";
import type { DraftSentence, DraftStatedAs } from "@civicsmith/slice-case-drafts";
import {
  field,
  fold,
  form,
  type Given,
  layout,
  type Phrase,
  row,
  said,
  section,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { citesField, citesLine } from "./case-citing.ts";
import { type CaseView, type Draft, mayWrite } from "./case-seen.ts";
import { isWriting, opening, overtaken, saving, sentencesBack, writtenBy } from "./case-writing.ts";
import { line, missing, orNull, valueIn } from "./parts.ts";

/** The parts that are nothing but sentences. */
export type Told = "account" | "says" | "why_this_subject" | "scope" | "acknowledgment" | "what_changed";

/** The most characters a sentence may hold (`DRAFT_LIMITS` of `slice/case-drafts`). */
export const SENTENCE_MAX = 2_000;

/** How a sentence may be stated: as a case may, the team's own reason only among what the case says of itself; or as no
 *  case may, which stays in the draft. */
// canon:j08amc — Only a draft may carry a non-factual passage, and only labeled
const statedIn = (part: Told | "left_out"): readonly DraftStatedAs[] => [
  ...(["fact", "opinion", "question"] as const),
  ...(part === "account" ? [] : (["own_reason"] as const)),
  ...(["commentary", "narrative"] as const),
];
const isDraftOnly = (as: string): boolean => as === "commentary" || as === "narrative";
const statedField = (name: string, part: Told | "left_out"): View =>
  field({
    name,
    label: "screen.case.stated-as",
    help: "screen.case.stated-as-help",
    takes: {
      one: statedIn(part).map((as) => ({
        value: as,
        words: said(codeWord("case-drafts", as)),
        ...(isDraftOnly(as) && { means: "screen.case.draft-only" as const }),
      })),
    },
    choices: "menu",
  });

/** The declared bias a sentence is framed by, among the statements in force, or by none. */
// canon:vkwbhb — Framing under a bias statement stays in drafts and working products
function framedField(view: CaseView, name: string, isFramed: boolean): View | null {
  const lens = valueIn(view.readings.lens)?.lens;
  const all = lens?.inForce === true ? lens.statements : [];
  // A framing whose statement is in force no longer can still be taken off.
  if (all.length === 0 && !isFramed) return null;
  return field({
    name,
    label: "screen.case.framed-by",
    help: "screen.case.framed-by-help",
    takes: {
      one: [
        { value: "none", words: said("screen.case.framed-by-none") },
        ...all.map(({ set, id, text }) => ({
          value: JSON.stringify({ set, statement: id }),
          words: written(text),
        })),
      ],
    },
    choices: "menu",
  });
}
const framedIn = (given: Given, name: string, now: unknown): unknown => {
  const chosen = given.chosen(name);
  return chosen === null ? now : chosen === "none" ? null : JSON.parse(chosen);
};

/** One sentence being changed. What isn't chosen anew stays as it is. */
function changing(
  view: CaseView,
  draft: Draft,
  part: Told | "left_out",
  all: readonly DraftSentence[],
  at: number,
  wrap: Wrap,
) {
  const one = all[at];
  if (one === undefined) return null;
  const of = `${part}-${at}-${view.memory.done}`;
  const over = view.memory.writing?.over ?? draft.parts[part].stamp;
  const cites = citesField(view, draft, of, one.cites, at);
  return form(
    overtaken(view, draft),
    field({
      name: `${of}-text`,
      label: "screen.case.sentence",
      takes: "lines",
      ownWords: true,
      starts: one.text,
      most: SENTENCE_MAX,
    }),
    statedField(`${of}-as`, part),
    cites.shown,
    framedField(view, `${of}-framed`, one.framedBy !== null),
    layout(
      "acts",
      saving(view, {
        ...{ part, over, key: of, tone: "primary" },
        words: (given) => {
          const text = orNull(given.typed(`${of}-text`));
          if (text === null) return missing("screen.case.sentence-needed");
          const back = sentencesBack(all);
          return wrap(
            back.map((each, place) =>
              place === at
                ? {
                    text,
                    as: given.chosen(`${of}-as`) ?? one.as,
                    framedBy: framedIn(given, `${of}-framed`, one.framedBy),
                    cites: cites.chosen(given),
                  }
                : each,
            ),
          );
        },
      }),
    ),
  );
}

type Wrap = (sentences: readonly unknown[]) => unknown;
const bare: Wrap = (sentences) => (sentences.length === 0 ? null : sentences);

/** The sentences of a part, each with how it is stated, what it rests on and what was said of it; and, for whoever may
 *  write, changing one, moving it up and taking it out. `wrap` makes a part of the sentences. */
export function sentencesOf(
  view: CaseView,
  draft: Draft,
  part: Told | "left_out",
  all: readonly DraftSentence[],
  wrap: Wrap = bare,
  beside: (at: number) => View | null = () => null,
): View | null {
  if (all.length === 0) return null;
  const may = mayWrite(view, draft) && draft.parts[part].removed === null;
  const { stamp } = draft.parts[part];
  return layout(
    "sheet",
    ...all.map((one, at) =>
      row({
        key: `${part}-${at}`,
        mark: withIcon("document"),
        words: written(one.text),
        beneath: line(
          one.as === "fact"
            ? null
            : tag(
                codeWord("case-drafts", one.as),
                isDraftOnly(one.as) ? { as: "attention", means: "screen.case.draft-only" } : {},
              ),
          one.framedBy === null
            ? null
            : tag("screen.case.framed", { as: "attention", means: "screen.case.framed-by-help" }),
          citesLine(view, draft, one.cites, one.as === "fact" ? "screen.case.rests-on-nothing" : null),
        ),
        says: together(
          beside(at),
          may && isWriting(view, part, at) ? changing(view, draft, part, all, at, wrap) : null,
        ),
        end: may
          ? layout(
              "acts",
              opening(view, { part, over: stamp, at }, "screen.case.change", "screen.case.change-means"),
              at === 0
                ? null
                : saving(view, {
                    ...{ part, over: stamp, key: `${part}-up-${at}`, label: "screen.case.move-up", tone: "quiet" },
                    words: () => {
                      const back = sentencesBack(all);
                      const [moved] = back.splice(at, 1);
                      if (moved !== undefined) back.splice(at - 1, 0, moved);
                      return wrap(back);
                    },
                  }),
              saving(view, {
                ...{ part, over: stamp, key: `${part}-out-${at}`, label: "screen.case.take-out", tone: "quiet" },
                words: () => wrap(sentencesBack(all).filter((_, place) => place !== at)),
              }),
            )
          : null,
      }),
    ),
  );
}

/** Writing sentences: what is typed on each line is one of its own, each stated the same way until it is changed. */
export function adding(
  view: CaseView,
  draft: Draft,
  part: Told | "left_out",
  all: readonly DraftSentence[],
  given: { readonly label: Phrase; readonly help: Phrase; readonly wrap?: Wrap },
): View {
  const of = `${part}-new-${view.memory.done}`;
  const { wrap = bare } = given;
  const writing = form(
    field({
      name: of,
      label: given.label,
      help: [given.help, "screen.case.each-line"],
      takes: "lines",
      ownWords: true,
    }),
    statedField(`${of}-as`, part),
    layout(
      "acts",
      saving(view, {
        ...{ part, over: draft.parts[part].stamp, key: of },
        words: ({ typed, chosen }) => {
          const texts = typed(of)
            .split("\n")
            .flatMap((text) => orNull(text) ?? []);
          const as = chosen(`${of}-as`);
          return texts.length === 0
            ? missing("screen.case.sentence-needed")
            : as === null
              ? missing("screen.case.stated-as-needed")
              : wrap([...sentencesBack(all), ...texts.map((text) => ({ text, as, framedBy: null, cites: [] }))]);
        },
      }),
    ),
  );
  return all.length === 0 ? writing : fold(`${part}-more`, "screen.case.add-more", writing);
}

/** One such part, in a section of its own: what it is for, its sentences, who wrote it, and writing it. `over` stands
 *  above its sentences, `under` beneath them; `may` is whether the reader may write this part. */
export function statement(
  view: CaseView,
  draft: Draft,
  part: Told,
  given: {
    readonly help: Phrase;
    readonly title?: Phrase;
    readonly over?: View | null;
    readonly under?: View | null;
    readonly may?: boolean;
    /** What the field is called, where its section's name says too little. */
    readonly label?: Phrase;
    readonly beside?: (at: number) => View | null;
  },
): View {
  const { parts } = draft;
  const all = parts[part].words ?? [];
  const may = mayWrite(view, draft) && given.may !== false;
  const title = given.title ?? codeWord("case-document", part);
  return section(
    title,
    layout(
      "stack",
      given.over ?? null,
      all.length === 0 && parts[part].removed === null ? layout("note", said("screen.case.not-written")) : null,
      sentencesOf(view, may ? draft : { ...draft, aside: true }, part, all, bare, given.beside),
      writtenBy(parts[part]),
      given.under ?? null,
      may ? adding(view, draft, part, all, { label: given.label ?? title, help: given.help }) : null,
    ),
  );
}
