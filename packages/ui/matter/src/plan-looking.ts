// A line to look by as an option is written or a scenario laid out, and what it finds, each with the press that takes it. Nothing is recorded by it.

import {
  layout,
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
import { type Offered, offeredRows } from "./choosing.ts";
import { small } from "./parts.ts";
import type { Sought } from "./plan-seen.ts";

/** How many of what was found stand on the page. */
const MOST = 12;

/** Looking for one choice of the form: `near` stands above the line, for what is likely meant. That nothing was found is told
 *  from that not all could be looked through, or that there is more than is listed. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function lookedFor<T>(
  { nth, sought }: { readonly nth: number; readonly sought: Sought },
  remake: (change: { readonly sought: Sought }) => void,
  given: {
    readonly slot: NonNullable<Sought>["for"];
    readonly label: Phrase;
    readonly help?: Phrase;
    readonly found: Reading<T>;
    readonly near?: readonly Offered[];
    readonly all: (found: T) => { readonly offered: readonly Offered[]; readonly isWhole: boolean };
  },
): View {
  const { slot, label, help, near = [] } = given;
  const name = `look-${slot}-${nth}`;
  const words = sought?.for === slot ? sought.words : "";
  return layout(
    "stack",
    strong(said(label)),
    help === undefined ? null : small(said(help)),
    near.length === 0 ? null : offeredRows(`near-${slot}`, near),
    searchBox(
      { name, label, most: 200 },
      press({
        key: slot,
        label: "screen.find.look",
        means: "screen.find.look-means",
        icon: "search",
        does: ({ typed }) => remake({ sought: { for: slot, words: typed(name).trim() } }),
      }),
    ),
    words === ""
      ? sought?.for === slot
        ? layout("note", said("screen.find.look-words-needed"))
        : null
      : state(given.found, (found) => {
          const { offered, isWhole } = given.all(found);
          const isAll = isWhole && offered.length <= MOST;
          return offered.length === 0
            ? small(
                said({ key: isWhole ? "screen.find.look-none" : "screen.find.look-none-so-far", values: { words } }),
              )
            : together(offeredRows(slot, offered.slice(0, MOST)), isAll ? null : small(said("screen.find.look-more")));
        }),
  );
}
