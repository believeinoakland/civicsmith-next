// Why a document was brought in though the team holds the same figures in a later or more final state: which document
// that is, the reasons members gave, and the line to give one. Nothing shows where no reason is needed and none was given.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  moment,
  type RowParts,
  row,
  said,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { quoteOf } from "./citing.ts";
import { OPS } from "./ops.ts";
import { documentAmong, space } from "./parts.ts";
import type { DocumentView, Reads } from "./seen.ts";

type Why = NonNullable<Reads["brought"]["given"][number]>;

/** One reason: who gave it, when and in which words. */
const reasonRow = ({ reason, by, at }: Why["reasons"][number], nth: number): RowParts => ({
  key: `brought-${nth}`,
  mark: withIcon("signed"),
  words: together(said({ key: "screen.document.brought-by", values: { member: by } }), space, moment(at)),
  says: written(reason),
});

/** The line to give a reason in. Who will read it is said before it is written. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
const giving = (view: DocumentView, document: string, given: number): View | null =>
  view.offers(OPS.giveReasonBroughtIn)
    ? form(
        field({
          name: `brought-${given}`,
          label: "screen.document.brought-why",
          help: ["screen.document.brought-read", "screen.document.brought-help"],
          takes: "line",
          ownWords: true,
        }),
        act(OPS.giveReasonBroughtIn, {
          reason: "own",
          args: ({ typed }) => {
            const reason = typed(`brought-${given}`).trim();
            return reason === "" ? { missing: "screen.document.brought-needed" } : { document, reason };
          },
        }),
      )
    : null;

/** What the member may know of it: the later state and the way to it, which only who may see that is told, and the
 *  reason, or that none was given yet. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function whyHere(view: DocumentView, { document }: HeldDocument): View | null {
  const { brought } = view.readings;
  const why = brought.is === "read" ? brought.value.given[0] : null;
  if (brought.is !== "read" || why == null) return null;
  const { reasons, later: held } = why;
  const later = held ?? [];
  if (reasons.length === 0 && later.length === 0) return null;
  const [last, ...earlier] = reasons;
  const isAsked = why.why === "none_yet";
  const gives = giving(view, document, reasons.length);
  return together(
    layout(
      "sheet",
      ...later.map((one) =>
        row({
          key: `later-${one.document}-${one.standing}-${one.words}`,
          mark: withIcon("noticed"),
          words: said("screen.document.brought-later"),
          beneath: [said(codeWord("calc.standing", one.standing)), called(quoteOf(one.words))],
          end: documentAmong(one.document, brought.value.each),
        }),
      ),
      last === undefined
        ? row({
            mark: withIcon(isAsked ? "nobody" : "accepted"),
            words: said(codeWord("review.why-brought-in", why.why)),
          })
        : row(reasonRow(last, reasons.length)),
    ),
    earlier.length === 0
      ? null
      : fold(
          "brought-earlier",
          "screen.document.brought-earlier",
          layout("sheet", ...earlier.map((one, at) => row(reasonRow(one, earlier.length - at)))),
        ),
    gives === null ? null : isAsked ? gives : fold("brought-again", "screen.document.brought-again", gives),
  );
}
