// Removing for good words of a draft that may not be held: a comment, an acknowledgment's words, a reader's name, and,
// once a case was published from it, a part.

import { codeWord } from "@civicsmith/edge-words";
import type { DraftPart } from "@civicsmith/slice-case-drafts";
import {
  act,
  called,
  expunged,
  fold,
  identifier,
  layout,
  type Phrase,
  row,
  said,
  thing,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { contributes, isIn, joined, sentences } from "./parts.ts";
import { groundOf, type Removing, removing } from "./removing.ts";

type Place = Taken<"expungeFromDraft">["places"][number];
type Removes = Removing & Parameters<typeof isIn>[0] & Parameters<typeof contributes>[0];

/** Removing what stands at one place of a draft. The evidence drawn into its copy goes with it, and is drawn again. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export function expunging(
  view: Removes,
  which: { readonly project: string; readonly draft: string },
  place: Place,
  then: (still: readonly string[]) => void,
  given: { readonly label?: Phrase; readonly says?: Phrase } = {},
): View | null {
  if (!isIn(view) || !contributes(view)) return null;
  const key = JSON.stringify(place);
  return removing(view, key, {
    says: "screen.review-copy.remove-says",
    ...given,
    act: act(OPS.expungeFromDraft, {
      key,
      reason: "asked",
      args: (given) => {
        const why = groundOf(view, given);
        return "missing" in why ? why : { ...which, places: [place], ...why, reason: given.reason };
      },
      then: ({ written: { stillInInbox } }) => then(stillInInbox),
    }),
  });
}

type Reviewed = Removes & {
  readonly address: { readonly subject: string | null; readonly within: string | null };
  readonly remember: (some: {
    readonly removing: null;
    readonly ground: null;
    readonly stillInInbox: readonly string[];
  }) => void;
};
/** The same on Review copy, which says what of it still waits in the inbox. */
export const removingFrom = (view: Reviewed, place: Place): View | null =>
  expunging(view, { project: view.address.subject ?? "", draft: view.address.within ?? "" }, place, (stillInInbox) =>
    view.remember({ removing: null, ground: null, stillInInbox }),
  );

/** That the inbox still holds the same words, which are removed there. */
export const stillHeld = (items: readonly string[]): View | null =>
  items.length === 0
    ? null
    : layout(
        "note",
        sentences(
          said("screen.review-copy.still-in-inbox"),
          joined(items.map((id) => thing({ kind: "inbox_item", id, name: identifier(id), card: [called(id)] }))),
        ),
      );

/** The parts of a draft that a case was published from, each to be removed. One still written is changed on Case. */
export function partsRemoved(view: Reviewed, draft: Answer<"readDraft">): View | null {
  if (draft.stands.as !== "published" || !isIn(view) || !contributes(view)) return null;
  const parts = (Object.keys(draft.parts) as DraftPart[]).filter(
    (part) => draft.parts[part].words !== null || draft.parts[part].removed !== null,
  );
  return fold(
    "parts",
    "screen.review-copy.parts",
    layout(
      "stack",
      layout("note", said("screen.review-copy.parts-say")),
      layout(
        "sheet",
        ...parts.map((part) =>
          row({
            key: `part-${part}`,
            mark: withIcon("document"),
            words: said(codeWord("case-drafts", part)),
            says: draft.parts[part].words === null ? expunged : removingFrom(view, { at: "part", part }),
          }),
        ),
      ),
    ),
  );
}
