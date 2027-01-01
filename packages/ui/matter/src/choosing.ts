// Choosing what an act is set beside, and what shows it: a line to look by, what it finds, and, of a document, the passages marked in
// it. Nothing is recorded by choosing.

import {
  called,
  layout,
  linkBeside,
  type Phrase,
  press,
  type Reading,
  row,
  said,
  screenAddress,
  searchBox,
  state,
  strong,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { Looking, Seeking } from "./choosing-seen.ts";
import type { Picked } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { AT, asked, asText, choicesOf, line, small } from "./parts.ts";
import { pieceInLine } from "./things.ts";

export type Offered = {
  readonly key: string;
  readonly shown: View;
  readonly says?: View | null;
  readonly take: (() => void) | null;
};
/** What was found, each with the press that takes it; `null` in its place where it can't be taken, which `says` tells. */
export const offeredRows = (slot: string, all: readonly Offered[]): View =>
  layout(
    "sheet",
    ...all.map(({ key, shown, says = null, take }) =>
      row({
        key: `${slot}-${key}`,
        words: shown,
        beneath: says,
        ...(take !== null && {
          end: press({
            key: `${slot}-${key}`,
            label: "screen.find.choose-it",
            means: "screen.find.choose-it-means",
            does: take,
          }),
        }),
      }),
    ),
  );

/** A line to look by for one choice, and what it finds. That nothing was found is told from that it couldn't be looked
 *  for, or that there is more than is listed. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function lookingFor<T>(given: {
  readonly slot: string;
  readonly label: Phrase;
  readonly looking: Looking;
  readonly look: (looking: Looking) => void;
  readonly found: Reading<T> | undefined;
  readonly all: (found: NonNullable<T>) => { readonly offered: readonly Offered[]; readonly isWhole: boolean };
}): View {
  const { slot, label, looking } = given;
  return layout(
    "stack",
    strong(said(label)),
    searchBox(
      { name: `look-${slot}`, label, most: 200 },
      press({
        key: slot,
        label: "screen.find.look",
        means: "screen.find.look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => {
          const words = typed(`look-${slot}`).trim();
          given.look({ slot, words, document: null, name: null, empty: words === "" });
        },
      }),
    ),
    looking?.slot !== slot || looking.document !== null
      ? null
      : looking.words === ""
        ? looking.empty === true
          ? layout("note", said("screen.find.look-words-needed"))
          : null
        : state(asked(given.found), (found) => {
            const { offered, isWhole } = given.all(found);
            return offered.length === 0
              ? small(
                  said({
                    key: isWhole ? "screen.find.look-none" : "screen.find.look-none-so-far",
                    values: { words: looking.words },
                  }),
                )
              : together(offeredRows(slot, offered), isWhole ? null : small(said("screen.find.look-more")));
          }),
  );
}

/** What was chosen, with the press that takes it away again, and what is said of it. */
export const chosenRow = (slot: string, shown: View, drop: () => void, says: View | null = null): View =>
  layout(
    "sheet",
    row({
      key: `chosen-${slot}`,
      words: shown,
      beneath: says,
      end: press({
        key: `drop-${slot}`,
        label: "screen.find.choose-another",
        means: "screen.find.choose-another-means",
        tone: "quiet",
        does: drop,
      }),
    }),
  );

const sought = <T extends Seeking>(to: Looking): Partial<T> => ({ looking: to }) as Partial<T>;

/** Looking for a document by words, for one choice, with the press that takes it. */
export const lookingForDocument = <T extends Seeking>(
  view: MatterView,
  { looking }: T,
  remake: (change: Partial<T>) => void,
  given: {
    readonly slot: string;
    readonly label: Phrase;
    readonly take: (document: string, name: View | null) => void;
  },
): View =>
  lookingFor({
    slot: given.slot,
    label: given.label,
    looking,
    look: (next) => remake(sought(next)),
    found: view.readings.documents,
    all: ({ documents, lanes }) => ({
      offered: documents.map((held) => {
        const name = held.name?.trim() || held.address || held.uncaptured || "";
        return {
          key: asText(held.document),
          shown: strong(name === "" ? said("screen.intake.no-name") : called(name)),
          take: () => given.take(asText(held.document), name === "" ? null : called(name)),
        };
      }),
      isWhole: lanes.every((lane) =>
        lane.searched ? lane.looked === "whole" && lane.next === null : lane.not.why !== "unreadable",
      ),
    }),
  });

/** The passages marked in the document that was opened, each with the press that takes it. Where the passage isn't marked
 *  yet, the document's own page marks it: beside this one, so that what is chosen here stays, and what is marked there comes
 *  into the list by itself. */
// canon:hf5a4g — Every reference points at content, in one target vocabulary
export function markedPassages<T extends Seeking>(
  view: MatterView,
  { looking }: T,
  remake: (change: Partial<T>) => void,
  given: {
    readonly slot: string;
    readonly label: Phrase;
    readonly document: string;
    /** Those chosen already, where several are taken. */
    readonly picked?: View | null;
    readonly take: (piece: Picked) => Partial<T>;
  },
): View {
  const { slot, label, document, picked = null } = given;
  return together(
    strong(said(label)),
    picked,
    state(asked(view.readings.pieces), ({ given: { items, next }, each }) => {
      const beside = choicesOf(
        [asked(view.readings.pieces), next !== null],
        ...each.map((one) => [one, false] as const),
      ).beside;
      return items.length === 0
        ? small(said("screen.matter.no-passage-marked"))
        : together(
            offeredRows(
              slot,
              items.map((piece, at) => {
                const shown = pieceInLine(asked(each[at]));
                const name = looking?.name ?? said("screen.document.a-document");
                const from = thing({ kind: "document", id: document, name, card: [name] });
                const chosen = {
                  document: String(piece.document),
                  address: String(piece.address),
                  shown: line(shown, from),
                };
                return {
                  key: chosen.address,
                  shown,
                  take: () => remake({ ...sought<T>(null), ...given.take(chosen) }),
                };
              }),
            ),
            beside,
          );
    }),
    layout(
      "links",
      linkBeside(
        screenAddress(AT.document, { subject: document }),
        withIcon("capture", said("screen.matter.mark-another")),
      ),
    ),
    small(said("screen.matter.mark-another-says")),
  );
}

/** Choosing a passage: a document, by its name, and then one of the passages marked in it. `near` are documents it is
 *  likely in, each opened by a press. */
export function choosingPiece<T extends Seeking>(
  view: MatterView,
  seeking: T,
  remake: (change: Partial<T>) => void,
  given: {
    readonly slot: string;
    readonly label: Phrase;
    readonly near?: readonly { readonly document: string; readonly words: Phrase; readonly name?: View }[];
    readonly take: (piece: Picked) => Partial<T>;
  },
): View {
  const { looking } = seeking;
  const { slot, label, near = [] } = given;
  const open = (document: string, name: View | null): void => remake(sought({ slot, words: "", document, name }));
  const document = looking?.slot === slot ? looking.document : null;
  if (document === null)
    return layout(
      "stack",
      near.length === 0
        ? null
        : layout(
            "acts",
            ...near.map(({ document: one, words, name = null }) =>
              press({
                key: `${slot}-${one}`,
                label: words,
                means: "screen.matter.near-means",
                does: () => open(one, name),
              }),
            ),
          ),
      lookingForDocument(view, seeking, remake, { slot, label, take: open }),
    );
  return layout(
    "stack",
    markedPassages(view, seeking, remake, { slot, label, document, take: given.take }),
    layout(
      "acts",
      press({
        key: `other-${slot}`,
        label: "screen.matter.other-document",
        means: "screen.matter.other-document-means",
        tone: "quiet",
        does: () => remake(sought(null)),
      }),
    ),
  );
}
