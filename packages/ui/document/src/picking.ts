// Finding something the record holds by its name, for an act that needs a second thing: another document, a subject the
// team follows, or a theme.

import { codeWord } from "@civicsmith/edge-words";
import {
  apartIn,
  apartSaid,
  askChosen,
  type Chosen,
  chosenApart,
  type Found,
  labelSaid,
  lookForWhom,
} from "@civicsmith/ui-apart";
import {
  type Ask,
  called,
  empty,
  field,
  layout,
  look,
  type Phrase,
  press,
  type Reading,
  said,
  searchBox,
  state,
  strong,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { line, namedAs, space } from "./parts.ts";

/** What the member looks for now, one thing at a time: which field it is for, the words, and what they chose. Where
 *  nothing was typed the words are empty, and nothing is asked. */
export type Finds = {
  readonly for: string;
  readonly words: string;
  readonly chosen: { readonly id: string; readonly name: string } | null;
} | null;

/** What a screen that finds things reads, remembers and draws with. */
export type Finding = {
  readonly memory: { readonly finds: Finds };
  readonly remember: (some: { readonly finds: Finds }) => void;
};

/** The most that are offered to choose from. */
const OFFERED = 25;

/** What is asked for documents whose own lines hold the words. */
export const documentsFound = (words: string) =>
  look(OPS.search, {
    ask: {
      query: words,
      within: { in: "whole", from: null },
      only: null,
      lanes: ["documents"],
      on: null,
      join: null,
    },
    after: null,
    limit: OFFERED,
  });
export const subjectsFound = (words: string, now: () => number): Ask<Found> => lookForWhom(words, null, now, OFFERED);
export const themesFound = (words: string) => look(OPS.themes, { words, after: null, limit: OFFERED });

/** What tells each subject that a member chose here from another of its name, by the id of the one it is of. */
export type ApartReads = { readonly [chosen: `apart:${string}`]: Chosen };
type ApartRead = { readonly [K in keyof ApartReads]: Reading<ApartReads[K]> };
/** Asks it of each, anew for each reader: nothing of it is kept with what they were chosen for. */
export const askApart = (
  ids: readonly string[],
  now: () => number,
): { readonly [K in keyof ApartReads]: Ask<ApartReads[K]> } =>
  Object.fromEntries(ids.map((id) => [`apart:${id}`, askChosen(id, now)]));
/** Says it beside the name, in plain words, since a link would leave the form with what was written in it. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const apartHere = (readings: ApartRead, id: string): View | null =>
  chosenApart(readings[`apart:${id}`], labelSaid);

/** One thing offered: its id, what it is called, and what else tells it from another: the test of a theme, or of a subject
 *  its kind and what tells it from another found of its name. */
type Offered = {
  readonly id: string;
  readonly name: string;
  readonly says?: string;
  readonly beside?: View;
};
export const asDocuments = ({ documents }: Answer<"search">) =>
  documents.map((held): Offered => ({ id: held.document, name: namedAs(held) }));

/** What the member chose for a field, `null` while they have not. */
export const chosenFor = ({ finds }: Finding["memory"], name: string) =>
  finds !== null && finds.for === name ? finds.chosen : null;

/** A field by which one thing is found and chosen. What is chosen stands in the screen's memory (`chosenFor`). */
export function finder<T>(
  { memory, remember }: Finding,
  given: {
    readonly name: string;
    readonly label: Phrase;
    readonly found: Reading<T>;
    readonly offers: (answer: T) => readonly Offered[];
    /** Whether more may be held than were found. */
    readonly isCut?: (answer: T) => boolean;
    /** One under another where each says more than a list that opens has room for. */
    readonly choices?: "plain";
    /** What tells the one chosen from another of its name. */
    readonly apart?: (id: string) => View | null;
  },
): View {
  const { name, label, found, offers, isCut, apart, choices = "menu" } = given;
  const mine = memory.finds?.for === name ? memory.finds : null;
  return layout(
    "stack",
    strong(said(label)),
    searchBox(
      { name: `find-${name}`, label },
      press({
        key: name,
        label: "screen.document.find",
        means: "screen.document.find-means",
        icon: "search",
        does: ({ typed }) => remember({ finds: { for: name, words: typed(`find-${name}`).trim(), chosen: null } }),
      }),
    ),
    mine === null
      ? null
      : mine.words === ""
        ? layout("note", said("screen.find.look-words-needed"))
        : state(found, (answer) => {
            const all = offers(answer).filter(({ name: called }) => called !== "");
            const choice =
              all.length === 0
                ? empty("screen.document.none-found")
                : field({
                    name: `pick-${name}`,
                    label: "screen.document.choose-one",
                    takes: {
                      one: all.map((one) => ({
                        value: one.id,
                        words: line(
                          called(one.says === undefined ? one.name : `${one.name}: ${one.says}`),
                          one.beside ?? null,
                        ),
                      })),
                    },
                    choices,
                    atOnce: {
                      stands: mine.chosen?.id ?? "",
                      choose: (id) => {
                        const one = all.find((each) => each.id === id);
                        remember({
                          finds: { ...mine, chosen: one === undefined ? null : { id: one.id, name: one.name } },
                        });
                      },
                    },
                  });
            return isCut?.(answer) === true ? together(choice, layout("small", said("screen.find.look-more"))) : choice;
          }),
    mine?.chosen == null
      ? null
      : layout(
          "small",
          line(
            together(said("screen.document.chosen"), space, called(mine.chosen.name)),
            apart?.(mine.chosen.id) ?? null,
          ),
        ),
  );
}

/** The same for a subject that the team follows: what tells those of one name apart stands beside each, and beside the one
 *  chosen. */
// canon:b2hfhj — There is one entity per person across every role and every source
// canon:96be7r — A possible match is explained field by field, never with a probability
export const subjectFinder = (
  view: Finding & { readonly readings: ApartRead & { readonly subjects: Reading<Found> } },
  given: { readonly name: string; readonly label: Phrase },
): View =>
  finder(view, {
    ...given,
    found: view.readings.subjects,
    offers: (found) => {
      const alike = apartIn(found);
      return found.items.map(({ id, label, kind }): Offered => {
        const apart = alike.get(id);
        const beside = line(said(codeWord("entities", kind)), apart === undefined ? null : apartSaid(apart));
        return { id, name: label, beside };
      });
    },
    isCut: ({ next }) => next !== null,
    choices: "plain",
    apart: (id) => apartHere(view.readings, id),
  });
