// What was removed for good of somebody or something, as the record still tells of it: never what it said.

import { codeWord } from "@civicsmith/edge-words";
import type { Page } from "@civicsmith/substrate-entities";
import type { RemovedForGood } from "@civicsmith/substrate-organisations";
import {
  called,
  layout,
  moment,
  type Phrase,
  type Reading,
  row,
  said,
  state,
  strong,
  subsection,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { gapless, inLine, note, pager } from "./parts.ts";
import { type ListKey, type Part, turning } from "./person-page.ts";

const list = ({ view }: Part, reading: Reading<Page<RemovedForGood>>, key: ListKey, none: Phrase): View => {
  const turned = view.memory.turned[key];
  return state(
    reading,
    ({ items, next }) => [
      layout(
        "sheet",
        ...items.map(({ what, ground, named, by, at }) =>
          row({
            mark: withIcon("nobody"),
            words: strong(said(codeWord("organisations", what))),
            beneath: [
              inLine(said(codeWord("store", ground)), named === null ? null : called(named)),
              together(said({ key: "screen.person.removed-by", values: { member: by } }), gapless, moment(at)),
            ],
          }),
        ),
      ),
      pager(key, turned, next, turning(view, key)),
    ],
    {
      none: ({ items, next }) => items.length === 0 && next === null && turned.length === 0,
      empty: note(none),
    },
  );
};

/** What was removed: statements that led from here, and of a person also facts, and statements that this record and
 *  another are one person. That some removals are told of elsewhere alone is said whatever was removed, so that it hints
 *  at none. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const removedOn = (part: Part): View => {
  const { removedLines, removedFacts } = part.more;
  return subsection(
    "screen.person.removed",
    list(part, removedLines, "removedLines", "screen.person.removed-lines-none"),
    removedFacts === undefined ? null : list(part, removedFacts, "removedFacts", "screen.person.removed-facts-none"),
    note("screen.person.removed-elsewhere"),
  );
};
