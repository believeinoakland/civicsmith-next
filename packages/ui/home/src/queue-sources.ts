// What the queue says of itself: which parts of the system answered, and whether it can be said that nothing waits.

import { foreignCodeWord } from "@civicsmith/edge-words";
import {
  called,
  fold,
  layout,
  type Phrase,
  paragraph,
  row,
  said,
  strong,
  tag,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { kindNamed } from "./item.ts";
import type { Answer } from "./ops.ts";
import { joined, space } from "./parts.ts";

type Page = Answer<"readFeed">;
type Source = Page["sources"][number];
type Class = keyof Page["classes"];

/** The kinds of item a source raises, by their names. */
const kindsOf = ({ kinds }: Source): View | null => joined(kinds.map(kindNamed), " · ");

const failed = ({ failure }: Source): boolean => failure !== null;
const FAILURES: Readonly<Record<string, Phrase>> = {
  item_producer_unanswered: "screen.queue.source-slow",
  item_producer_threw: "screen.queue.source-fault",
  items_nonconforming: "screen.queue.source-unfit",
};
/** Why a source gave nothing: what kept it from answering, or its owner's own reason. */
const whyNot = ({ owner, failure }: Source): View => {
  const word = failure === null ? null : (FAILURES[failure] ?? foreignCodeWord(owner, failure));
  return word === null ? undetermined(said("screen.queue.source-untold")) : said(word);
};

/** That some of what could raise an item didn't answer: what it would tell of, and why; `null` where all did. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
// canon:s9eqwz — Every item carries a class and a catalogued kind of that class, or its producer's items are withheld and the producer named
export function unanswered({ sources }: Page): View | null {
  const those = sources.filter(failed);
  if (those.length === 0) return null;
  return together(
    layout(
      "sheet",
      row({
        mark: withIcon("withheld"),
        words: [strong(said("screen.queue.not-whole")), space, said("screen.queue.not-whole-says")],
        says: together(...those.map((one) => paragraph(kindsOf(one), called(": "), whyNot(one)))),
      }),
    ),
  );
}

/** Every source, and whether it answered. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export const everySource = ({ sources }: Page): View =>
  fold(
    "sources",
    "screen.queue.sources",
    together(
      layout("small", said("screen.queue.sources-says")),
      layout(
        "sheet",
        ...sources.map((one) =>
          row({
            key: one.producer,
            words: kindsOf(one),
            end: failed(one)
              ? tag("screen.queue.source-failed", { as: "attention" })
              : tag("screen.queue.source-answered", { as: "plain" }),
          }),
        ),
      ),
    ),
  );

/** What a page with no item on it says: that nothing waits, only where everything that could say otherwise was read to
 *  its end; else that this can't be told. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export function nothing(
  { classes, next, quieted }: Page,
  only: Class | null,
  isFirst: boolean,
  isPutOff: boolean,
): View {
  if (!isFirst || next !== null) return layout("note", said("screen.queue.page-empty"));
  const looked = only === null ? Object.values(classes) : [classes[only]];
  if (!looked.every((how) => how === "read")) return layout("note", said("screen.queue.cannot-tell"));
  return layout(
    "note",
    said(only === null ? "screen.queue.nothing" : "screen.queue.nothing-of-kind"),
    quieted > 0 || isPutOff ? [space, said("screen.queue.quieted-below")] : null,
  );
}
