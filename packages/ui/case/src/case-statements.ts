// The parts of a draft that are sentences: each sentence with what it rests on and how it is stated, one changed, taken
// out or added.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseWant } from "@civicsmith/slice-case-check-forms";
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
import { type Changed, changedIn, opening, overtaken, saving, sentencesBack, writtenBy } from "./case-writing.ts";
import { formOf, line, missing, orNull, sentences, small, valueIn } from "./parts.ts";

/** The parts that are nothing but sentences. */
export type Told = "account" | "says" | "why_this_subject" | "scope" | "acknowledgment" | "what_changed";

/** The most characters a sentence may hold (`DRAFT_LIMITS` of `slice/case-drafts`). */
export const SENTENCE_MAX = 2_000;

/** How a sentence may be stated: as a case may, the team's own reason only among what the case says of itself; or as no
 *  case may, which stays in the draft. */
// canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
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

/** How a sentence is stated, where that is no fact, and that a declared bias frames it. */
export const statedAs = ({ as, framedBy }: Pick<DraftSentence, "as" | "framedBy">): readonly (View | null)[] => [
  as === "fact"
    ? null
    : tag(codeWord("case-drafts", as), isDraftOnly(as) ? { as: "attention", means: "screen.case.draft-only" } : {}),
  framedBy === null ? null : tag("screen.case.framed", { as: "attention", means: "screen.case.framed-by-help" }),
];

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

/** One sentence being changed. What isn't chosen anew stays as it is. One that isn't there any more as the member read it
 *  is saved as one more. */
function changing(
  view: CaseView,
  draft: Draft,
  part: Told | "left_out",
  all: readonly DraftSentence[],
  { was, form: name, at, over }: Changed<DraftSentence>,
  wrap: Wrap,
) {
  const of = formOf(view, name);
  const cites = citesField(view, draft, of, was.cites, at !== null);
  return form(
    overtaken(view, draft.parts[part], at),
    field({
      name: `${of}-text`,
      label: "screen.case.sentence",
      takes: "lines",
      ownWords: true,
      starts: was.text,
      most: SENTENCE_MAX,
    }),
    statedField(`${of}-as`, part),
    cites.shown,
    framedField(view, `${of}-framed`, was.framedBy !== null),
    layout(
      "acts",
      saving(view, {
        ...{ part, over, key: of, form: name, tone: "primary" },
        words: (given) => {
          const text = orNull(given.typed(`${of}-text`));
          if (text === null) return missing("screen.case.sentence-needed");
          const back = sentencesBack(all);
          const made = {
            text,
            as: given.chosen(`${of}-as`) ?? was.as,
            framedBy: framedIn(given, `${of}-framed`, was.framedBy),
            cites: cites.chosen(given, at === null ? null : { at, cites: was.cites }),
          };
          return wrap(at === null ? [...back, made] : back.map((each, place) => (place === at ? made : each)));
        },
      }),
    ),
  );
}

const OF_OPEN = /^determinations\[\d+\]\.rules\[\d+\]\.open\.says\[\d+\]\.says$/;
const PLACE = /^(?:statements\.([a-z_]+)|(account))\[\d+\]\.text$/;
/** The part of the case in which a text stands that seems to be marked wrongly, by the path the check gives; `null` for
 *  any that is neither a sentence nor said of a rule's open words. */
export function placeOfText(path: string): Phrase | null {
  if (OF_OPEN.test(path)) return codeWord("case-drafts", "open_says");
  const [, statement, account] = PLACE.exec(path) ?? [];
  const part = (statement ?? account) as Told | "left_out" | undefined;
  return part === undefined ? null : codeWord("case-document", part);
}
type Seems = Extract<CaseWant, { readonly want: "marking_confirmed" }>["seems"][number];
/** That a text seems to be marked as what it isn't, and why, for an owner, by the last check of the case as a whole. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
function seemsShown(view: CaseView, isIt: (one: Seems) => boolean): View | null {
  const want = valueIn(view.readings.check)?.given.wants.find((one) => one.want === "marking_confirmed");
  const one = want?.seems.find(isIt);
  return one === undefined
    ? null
    : small(
        sentences(said("screen.case.marking-hint"), ...one.why.map((why) => said(codeWord("case-judging.seems", why)))),
      );
}
const seemsMarked = (view: CaseView, part: Told | "left_out", { text, as }: DraftSentence): View | null =>
  seemsShown(view, (each) => {
    const [, statement, account] = PLACE.exec(each.at) ?? [];
    return (statement ?? account) === part && each.says === text && each.as === as;
  });
/** The same of a statement on a rule's open words. */
export const openSeems = (view: CaseView, says: string): View | null =>
  seemsShown(view, (each) => OF_OPEN.test(each.at) && each.says === says);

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
  const may = mayWrite(view, draft);
  const { stamp } = draft.parts[part];
  const writes = may ? changedIn(view, part, draft.parts[part], all) : null;
  const change = writes === null ? null : changing(view, draft, part, all, writes, wrap);
  const gone = writes?.at === null ? change : null;
  if (all.length === 0) return gone;
  const sheet = layout(
    "sheet",
    ...all.map((one, at) =>
      row({
        key: `${part}-${at}`,
        mark: withIcon("document"),
        words: written(one.text),
        beneath: line(
          ...statedAs(one),
          one.as === "fact"
            ? citesLine(view, draft, one.cites, "screen.case.rests-on-nothing")
            : citesLine(view, draft, one.cites, null, "screen.published.speaks-of"),
        ),
        says: together(beside(at), seemsMarked(view, part, one), writes?.at === at ? change : null),
        end: may
          ? layout(
              "acts",
              opening(view, { part, stamp, at, was: one }, "screen.case.change", "screen.case.change-means"),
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
  return gone === null ? sheet : layout("stack", sheet, gone);
}

/** Writing sentences: what is typed on each line is one of its own, each stated the same way until it is changed. */
export function adding(
  view: CaseView,
  draft: Draft,
  part: Told | "left_out",
  all: readonly DraftSentence[],
  given: { readonly label: Phrase; readonly help: Phrase; readonly wrap?: Wrap },
): View {
  const name = `${part}-more`;
  const of = formOf(view, name);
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
        ...{ part, over: draft.parts[part].stamp, key: of, form: name },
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
