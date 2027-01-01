// That the team holds the same figures in a later or more final state: which document has them so and how settled it says
// they are, wherever these screens tell of it; and why the lesser one is here, or that nobody has said yet.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldLater } from "@civicsmith/intake-gathering";
import type { statedReadings } from "@civicsmith/intake-interpretation";
import type { BroughtIn } from "@civicsmith/intake-review";
import {
  type Ask,
  called,
  each,
  layout,
  look,
  type OpRef,
  opRef,
  type Reading,
  type RefOf,
  said,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { documentAt } from "./parts.ts";

/** What members stated of a document, by which it is known whether anybody has read a figure in it. */
export const STATED: RefOf<typeof statedReadings> = opRef("stated_readings");
type Stated = typeof STATED extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
type Told = readonly (BroughtIn | null)[];
/** Why each of several documents was brought in; and, of each whose later states can't be told (`untoldOf`), in that
 *  order, what members stated of it. */
export type Brought = { readonly given: Told; readonly each: readonly Reading<Stated>[] };
const untoldOf = (told: Told): readonly string[] =>
  told.flatMap((one) => (one !== null && one.later === null ? [String(one.document)] : []));
/** The most of what members stated of one document that is looked through for figures: as much as one answer holds. */
const STATED_READ = 200;
/** Asks it of these documents. */
export const broughtOf = (documents: readonly string[]): Ask<Brought> =>
  each(look(OPS.whyBroughtIn, { documents }), (told) =>
    untoldOf(told).map((document) => look(STATED, { document, after: null, limit: STATED_READ })),
  );
/** Whether a later state can't be told of figures that a member read in a document: of one in which nobody has read any,
 *  or that is out of use, which its own row says, there is nothing to tell. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function isUntold({ given, each: all }: Brought, document: string): boolean {
  const stated = all[untoldOf(given).indexOf(document)];
  if (stated === undefined || stated.is === "waiting") return false;
  if (stated.is !== "read") return !(stated.is === "refused" && stated.refusal.code === "document_not_in_use");
  const { items, next } = stated.value;
  return next !== null || items.some(({ holds, withdrawn }) => holds.of === "data" && withdrawn === null);
}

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
 *  one in or its lack; or, where it is `untold` of figures that somebody read (`isUntold`), that this can't be told. A reason that was given is said to whoever reads the document, the
 *  rest only beside a later state. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
export function besideLater({ why, reasons, later: told }: BroughtIn, untold = false): View | null {
  const later = [...new Map((told ?? []).map((one) => [one.document, one])).values()];
  const [first] = later;
  const [given] = reasons;
  const parts = [
    first === undefined
      ? untold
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
