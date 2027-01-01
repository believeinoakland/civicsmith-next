// What is looked for while something is chosen, and what is asked to find it.

import { each, look, refreshed, type View } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";

/** What is looked for, and for which choice: by words, or among the passages marked in a document, with its name where
 *  that is known. */
export type Looking = {
  readonly slot: string;
  readonly words: string;
  readonly document: string | null;
  readonly name: View | null;
  /** That it was pressed with nothing typed, and not only opened. */
  readonly empty?: boolean;
} | null;
export type Seeking = { readonly looking: Looking };

/** How many of each are listed to choose from. */
export const LISTED = 50;
/** Choices that are looked for among other things than documents. */
const OF_THEIR_OWN = ["office", "rule", "who", "money-of"];

/** The documents that the words find, or the passages of the one that was opened. */
export function askSeeking(seeking: Seeking | null): object {
  const looking = seeking?.looking ?? null;
  if (looking === null || OF_THEIR_OWN.includes(looking.slot)) return {};
  const { document, words } = looking;
  if (document !== null)
    return {
      // Asked again from time to time: a passage may be marked meanwhile, on the document's own page.
      pieces: each(refreshed(look(OPS.contentOfDocument, { document, after: null, limit: LISTED })), ({ items }) =>
        items.map(({ document: held, address }) =>
          look(OPS.readContent, { document: String(held), address: String(address) }),
        ),
      ),
    };
  return words === ""
    ? {}
    : {
        documents: look(OPS.search, {
          ask: {
            query: words,
            within: { in: "whole", from: null },
            only: null,
            lanes: ["documents"],
            on: null,
            join: null,
          },
          after: null,
          limit: LISTED,
        }),
      };
}
