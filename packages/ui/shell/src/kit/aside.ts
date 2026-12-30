// What members set aside of what was suggested, apart from what still stands open.

import type { Phrase, SetAsideShown, View, ViewPart } from "../../contract.ts";
import { fold, layout, row, subsection } from "./layout.ts";
import { called, moment, said, together, written } from "./words.ts";

const byWhom = (word: Phrase, who: View, at: string): View =>
  together(said(word), called(" "), who, called(", "), moment(at));

const asideRow = ({ key, words, mark, by, reason, says, taken, act }: SetAsideShown): View =>
  row({
    key: `aside-${key}`,
    // Before the words and not in a column of its own, which on a phone would take half of what is told.
    words: mark === undefined ? words : together(mark, called(" "), together(words)),
    beneath: [
      by === null ? null : byWhom("screen.shell.aside-by", by.who, by.at),
      reason === null ? said("screen.shell.aside-no-reason") : written(`“${reason}”`),
      taken === undefined ? null : byWhom("screen.shell.aside-taken", taken.by, taken.at),
    ],
    says: layout("stack", says ?? null, taken === undefined ? (act ?? null) : null),
  });

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const setAside = (
  name: string,
  all: readonly SetAsideShown[],
  { heading, rest = null }: { readonly heading?: Phrase; readonly rest?: ViewPart } = {},
): View | null => {
  const isWhole = rest === null;
  if (all.length === 0 && isWhole) return null;
  const rows = all.length === 0 ? null : layout("sheet", ...all.map(asideRow));
  if (heading !== undefined) return subsection(heading, rows, rest);
  const count = all.filter(({ taken }) => taken === undefined).length;
  return fold(
    `aside-${name}`,
    isWhole && count > 0 ? { key: "screen.shell.aside-count", values: { count } } : "screen.shell.aside",
    layout("stack", count === 0 ? null : layout("small", said("screen.shell.aside-says")), rows, rest),
  );
};
