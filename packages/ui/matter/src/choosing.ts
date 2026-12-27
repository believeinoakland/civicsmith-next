// Choosing what a determination is made of: a line to look by, what it finds, and, of a document, the passages marked in
// it. Nothing is recorded by choosing.

import {
  called,
  layout,
  link,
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
import type { Looking, Picked } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { AT, asked, asText, choicesOf, line, small } from "./parts.ts";
import { pieceInLine } from "./things.ts";

/** A form that holds what is looked for in it, and the change of some of what it holds. */
type Holds = { readonly looking: Looking };
export type Remake<Form> = (change: Partial<Form>) => void;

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
        does: ({ typed }) => given.look({ slot, words: typed(`look-${slot}`).trim(), document: null, name: null }),
      }),
    ),
    looking?.slot !== slot || looking.words === "" || looking.document !== null
      ? null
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

/** What was chosen, with the press that takes it away again. */
export const chosenRow = (slot: string, shown: View, drop: () => void): View =>
  layout(
    "sheet",
    row({
      key: `chosen-${slot}`,
      words: shown,
      end: press({
        key: `drop-${slot}`,
        label: "screen.find.choose-another",
        means: "screen.find.choose-another-means",
        tone: "quiet",
        does: drop,
      }),
    }),
  );

/** Choosing a passage: a document, by its name, and then one of the passages marked in it. `near` are documents it is
 *  likely in, each opened by a press. Where the passage isn't marked yet, the document's own page marks it. */
// canon:hf5a4g — Every reference points at content, in one target vocabulary
export function choosingPiece<Form extends Holds>(
  view: MatterView,
  held: Form,
  change: Remake<Form>,
  given: {
    readonly slot: string;
    readonly label: Phrase;
    readonly near?: readonly { readonly document: string; readonly words: Phrase }[];
    readonly take: (piece: Picked) => Partial<Form>;
  },
): View {
  const { slot, label, near = [] } = given;
  const { looking } = held;
  const look = (next: Looking, more: Partial<Form> = {}): void => change({ ...more, looking: next } as Partial<Form>);
  const open = (document: string, name: View | null): void => look({ slot, words: "", document, name });
  const document = looking?.slot === slot ? looking.document : null;
  if (document === null)
    return layout(
      "stack",
      near.length === 0
        ? null
        : layout(
            "acts",
            ...near.map(({ document: one, words }) =>
              press({
                key: `${slot}-${one}`,
                label: words,
                means: "screen.matter.near-means",
                does: () => open(one, null),
              }),
            ),
          ),
      lookingFor({
        slot,
        label,
        looking,
        look,
        found: view.readings.documents,
        all: ({ documents, lanes }) => ({
          offered: documents.map((held) => {
            const name = held.name?.trim() || held.address || held.uncaptured || "";
            return {
              key: asText(held.document),
              shown: strong(name === "" ? said("screen.intake.no-name") : called(name)),
              take: () => open(asText(held.document), name === "" ? null : called(name)),
            };
          }),
          isWhole: lanes.every((lane) =>
            lane.searched ? lane.looked === "whole" && lane.next === null : lane.not.why !== "unreadable",
          ),
        }),
      }),
    );
  return layout(
    "stack",
    strong(said(label)),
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
                  take: () => look(null, given.take(chosen)),
                };
              }),
            ),
            beside,
          );
    }),
    layout(
      "links",
      link(screenAddress(AT.document, { subject: document }), withIcon("capture", said("screen.matter.mark-another"))),
    ),
    layout(
      "acts",
      press({
        key: `other-${slot}`,
        label: "screen.matter.other-document",
        means: "screen.matter.other-document-means",
        tone: "quiet",
        does: () => look(null),
      }),
    ),
  );
}
/** The passages chosen so far, each to be taken out again. */
export const pieces = (slot: string, all: readonly Picked[], keep: (all: readonly Picked[]) => void): View | null =>
  all.length === 0
    ? null
    : layout(
        "sheet",
        ...all.map((one) =>
          row({
            key: `${slot}-${one.document}-${one.address}`,
            words: one.shown,
            end: press({
              key: `out-${slot}-${one.address}`,
              label: "screen.matter.take-out",
              means: "screen.matter.take-out-means",
              tone: "quiet",
              does: () => keep(all.filter((other) => other !== one)),
            }),
          }),
        ),
      );
