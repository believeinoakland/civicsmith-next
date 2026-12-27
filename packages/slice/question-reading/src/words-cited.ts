// The words of others that legs give: what a member who concludes on them may quote as a document's own.

import type { Extent } from "@civicsmith/found-passages";
import { passageText } from "@civicsmith/intake-text";
import { parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { LegTarget } from "@civicsmith/slice-basis";
import { contentNamed, OBSERVATION_ID, type PieceNamed } from "@civicsmith/slice-content";
import { type NormId, portionOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { State } from "./state.ts";

type Of<K extends LegTarget["kind"]> = Extract<LegTarget, { readonly kind: K }>;

/** The words of a passage as they are shown with its piece; `null` for a document whole and for a member's account. */
function passageWords(state: State, ctx: CallContext, { document, address }: Of<"content">): string | null {
  if (parseId(OBSERVATION_ID, document).ok) return null;
  const [piece = null] = contentNamed(state.given.contents, ctx, [{ document, address } as PieceNamed]);
  return piece === null || piece.place.kind === "document" ? null : piece.text.words;
}
/** The document's own words at a portion of a rule; `null` for a rule named whole. */
function portionWords(state: State, ctx: CallContext, { norm, portion }: Of<"standard">): string | null {
  if (portion === null) return null;
  const held = portionOf(state.given.norms, ctx, norm as NormId, portion);
  if (!held.ok) return null;
  const { document, extent } = held.value.passage;
  const read = passageText(state.given.text, ctx, document, extent as Extent);
  if (!read.ok) return null;
  return read.value.parts.flatMap(({ says, text }) => (says === "document" ? [text] : [])).join("\n\n");
}

// canon:gmhdxy — Everything a conclusion rests on must be presentable
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
export const wordsCited: typeof C.wordsCited = (reading, ctx, targets) => {
  const state = State.of(reading);
  return targets.flatMap((target) => {
    // Everything is asked in the call's own context, so nothing is told here that is kept from it.
    const words =
      target.kind === "content"
        ? passageWords(state, ctx, target)
        : target.kind === "standard"
          ? portionWords(state, ctx, target)
          : null;
    return words === null || words === "" ? [] : [words];
  });
};
