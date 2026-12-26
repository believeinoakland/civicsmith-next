// That the team holds the same figures in a later or more final state: which document has them so and how settled it says
// they are, wherever these screens tell of it; and why the lesser one is here, or that nobody has said yet.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldLater } from "@civicsmith/intake-gathering";
import type { BroughtIn } from "@civicsmith/intake-review";
import { called, layout, said, together, undetermined, type View, written } from "@civicsmith/ui-shell";
import { documentAt } from "./parts.ts";

/** That the figures of a link not brought in are held already, and how settled the document that has them says they are,
 *  in its words. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export const laterSays = ({ standing, words }: HeldLater): View =>
  words === null
    ? said(codeWord("calc.standing", standing))
    : said({ key: codeWord("gathering.held-later", standing), values: { words } });
/** The way to it. */
export const toLater = ({ document }: HeldLater): View => documentAt(document, "screen.intake.open-later");

/** What is said beside a document in a list: each later state that the member may see, with the reason for bringing this
 *  one in or its lack; or that this can't be told. A reason that was given is said to whoever reads the document, the
 *  rest only beside a later state. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function besideLater({ why, reasons, later: told }: BroughtIn): View | null {
  const later = [...new Map((told ?? []).map((one) => [one.document, one])).values()];
  const [first] = later;
  const [given] = reasons;
  const parts = [
    first === undefined
      ? told === null
        ? undetermined(said("screen.find.later-untold"))
        : null
      : together(
          said("screen.document.brought-later"),
          called(" "),
          said(codeWord("calc.standing", first.standing)),
          called(first.words === null ? " " : ` “${first.words}” `),
          toLater(first),
        ),
    later.length < 2 ? null : said({ key: "screen.find.later-more", values: { count: later.length - 1 } }),
    given !== undefined
      ? together(
          said({ key: "screen.find.brought-by", values: { member: given.by } }),
          called(" "),
          written(given.reason),
        )
      : first === undefined || why === "none_needed"
        ? null
        : said(codeWord("review.why-brought-in", why)),
  ].filter((one) => one !== null);
  return parts.length === 0
    ? null
    : layout("small", ...parts.flatMap((one, at) => (at === 0 ? [one] : [called(" · "), one])));
}
