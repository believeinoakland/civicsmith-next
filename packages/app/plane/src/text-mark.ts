// The digest of a document's whole text, by which `substrate/ties` knows whether it changed since a placement in a theme
// was set aside.
import { passageParts, type TextKeeping, textsHeld } from "@civicsmith/intake-text";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { TextMarkReader } from "@civicsmith/substrate-ties";

/** About how much of a text goes into one step of its digest, so that a long one is never held whole. */
const STEP = 1 << 18;

/** Of the text as it is read now, whoever may read which of it; none while it is first read, or where none of it was.
 *  */
// canon:y3drm9 — `kernel/work`: how a package asks for work that returns a proposal
export const textMarkReader =
  (text: TextKeeping): TextMarkReader =>
  async (ctx, document) => {
    const [held] = textsHeld(text, ctx, [document]);
    if (typeof held !== "object" || held?.stands !== "read") return null;
    const parts = passageParts(text, ctx, document, { kind: "document", ref: "the whole document" });
    if (!parts.ok || parts.value.read === "not_read") return null;
    let [mark, step] = ["", ""];
    for (const part of parts.value) {
      step += `${part.text}\n`;
      if (step.length < STEP) continue;
      mark = sha256(mark + step);
      step = "";
    }
    return sha256(mark + step);
  };
