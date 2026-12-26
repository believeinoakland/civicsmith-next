// Why a document was brought in though the team holds the same figures in a later or more final state: which document
// that is, the reasons members gave, and the line to give one. Nothing shows where no such document is held
// and none was given.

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

/** The line to give a reason in. Who will read it is said before it is written. Its name turns on the member's own
 *  reasons alone, so that a colleague's, given meanwhile, empties nothing. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:y353p0 — Alive means live: what changes shows promptly, unless the update would disrupt the member
function giving(view: DocumentView, document: string, isAsked: boolean): View | null {
  const { memory, remember, offers } = view;
  const { reasoned, reasoning } = memory;
  const name = `brought-${reasoned}`;
  return offers(OPS.giveReasonBroughtIn)
    ? form(
        field({
          name,
          label: "screen.document.brought-why",
          help: ["screen.document.brought-read", "screen.document.brought-help"],
          takes: "line",
          ownWords: true,
          // What was begun in the open stays there, though the reason is asked for no more.
          paused: (value) => {
            const writes = isAsked && value.trim() !== "";
            if (writes && !reasoning) remember({ reasoning: true });
            if (value.trim() === "" && reasoning) remember({ reasoning: false });
          },
        }),
        act(OPS.giveReasonBroughtIn, {
          reason: "own",
          args: ({ typed }) => {
            const reason = typed(name).trim();
            return reason === "" ? { missing: "screen.document.brought-needed" } : { document, reason };
          },
          then: () => remember({ reasoning: false, reasoned: reasoned + 1 }),
        }),
      )
    : null;
}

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
  const gives = giving(view, document, isAsked);
  return together(
    layout(
      "sheet",
      ...later.map((one) =>
        row({
          key: `later-${one.document}-${one.standing}-${one.words}`,
          mark: withIcon("noticed"),
          words: said("screen.document.brought-later"),
          beneath: [
            said(codeWord("calc.standing", one.standing)),
            ...(one.words === null ? [] : [called(quoteOf(one.words))]),
          ],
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
    gives === null
      ? null
      : isAsked || view.memory.reasoning
        ? gives
        : fold("brought-again", "screen.document.brought-again", gives),
  );
}
