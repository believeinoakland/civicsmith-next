// Finding something the record holds by its name, for an act that needs a second thing: another document, a subject the
// team follows, or a theme.

import {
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
import { namedAs, space } from "./parts.ts";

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
export const subjectsFound = (words: string) =>
  look(OPS.subjectsNamed, { words, kinds: null, after: null, limit: OFFERED });
export const themesFound = (words: string) => look(OPS.themes, { words, after: null, limit: OFFERED });

/** One thing offered: its id, what it is called, and what else tells it from another, as the test of a theme. */
type Offered = { readonly id: string; readonly name: string; readonly says?: string };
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
  },
): View {
  const { name, label, found, offers } = given;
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
            return all.length === 0
              ? empty("screen.document.none-found")
              : field({
                  name: `pick-${name}`,
                  label: "screen.document.choose-one",
                  takes: {
                    one: all.map((one) => ({
                      value: one.id,
                      words: called(one.says === undefined ? one.name : `${one.name}: ${one.says}`),
                    })),
                  },
                  choices: "menu",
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
          }),
    mine?.chosen == null
      ? null
      : layout("small", together(said("screen.document.chosen"), space, called(mine.chosen.name))),
  );
}
