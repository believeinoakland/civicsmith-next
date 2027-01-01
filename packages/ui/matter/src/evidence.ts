// What a form about what came of an act chooses from the record to show something by: passages, and questions of the
// project that have an answer. Nothing is typed that the record can give.

import {
  field,
  type Given,
  layout,
  type Phrase,
  said,
  strong,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { pickedRows, withPicked } from "./cause.ts";
import { choosingPiece } from "./choosing.ts";
import type { Seeking } from "./choosing-seen.ts";
import type { Picked } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import type { Taken } from "./ops.ts";
import { asked, choicesOf, small, valueIn } from "./parts.ts";

type EvidenceAsked = Taken<"stateAddressed">["shownBy"][number];

/** The questions the project draws on that have an answer, with why none is listed, or that there may be more. */
export function answeredIn({ readings }: MatterView) {
  const reading = asked(readings.answered);
  const read = valueIn(reading);
  return { all: read?.items ?? [], ...choicesOf([reading, (read?.next ?? null) !== null]) };
}

/** Choosing passages, and ticking questions; `ticks` is the name of that field. */
export function evidenceToChoose<T extends Seeking & { readonly shownBy: readonly Picked[] }>(
  view: MatterView,
  made: T,
  remake: (change: Partial<T>) => void,
  {
    slot,
    label,
    look,
    ticks,
    held = [],
  }: {
    readonly slot: string;
    readonly label: Phrase;
    readonly look: Phrase;
    readonly ticks: string;
    readonly held?: readonly string[];
  },
): View {
  const { all, beside, instead } = answeredIn(view);
  // A question that the earlier one rests on may have lost its answer since: it is told that it isn't taken over.
  const isLeft =
    valueIn(asked(view.readings.answered)) !== null &&
    held.some((one) => !all.some(({ question }) => String(question) === one));
  const keep = (shownBy: readonly Picked[]): Partial<T> => ({ shownBy }) as unknown as Partial<T>;
  return layout(
    "stack",
    strong(said(label)),
    pickedRows(slot, made.shownBy, (shownBy) => remake(keep(shownBy))),
    choosingPiece(view, made, remake, { slot, label: look, take: (piece) => keep(withPicked(made.shownBy, piece)) }),
    all.length === 0
      ? instead
      : together(
          field({
            name: ticks,
            held,
            label: "screen.matter.shown-by-questions",
            takes: { any: all.map(({ question, words }) => ({ value: String(question), words: written(words) })) },
            choices: "plain",
          }),
          beside,
        ),
    isLeft ? small(said("screen.matter.question-left")) : null,
  );
}
/** The same as an op takes it. */
export const evidenceGiven = (
  { shownBy }: { readonly shownBy: readonly Picked[] },
  ticks: string,
  { ticked }: Given,
): readonly EvidenceAsked[] => [
  ...shownBy.map(({ document, address }) => ({ piece: { document, address } })),
  ...ticked(ticks).map((question) => ({ question })),
];
